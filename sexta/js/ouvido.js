// HR Smart · Sexta-feira — ouvido do navegador no celular: ouve "Sexta-feira" dentro do aparelho (Vosk, grátis, sem internet) e grava o pedido.
// Não usa o ouvido do Chrome, que apita toda vez que liga. Mesma conta do app Android (OuvidoVosk.java). Nada sai do celular antes de ele ser chamado.
const FRASES = '["sexta feira", "segunda feira", "terça feira", "quarta feira", "quinta feira", "sexta", "feira", "[unk]"]', AQUI = new URL('../../kit/ouvido/', import.meta.url).href, HZ = 16000;
let modelo = null;
const carrega = () => modelo ||= (async () => {
  if (!window.Vosk) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = AQUI + 'vosk.js?v=1'; s.onload = ok; s.onerror = () => no(new Error('sem o ouvido')); document.head.append(s); });
  return window.Vosk.createModel(AQUI + 'pt.tar.gz', -1);
})().catch(e => { modelo = null; throw e; });
// "sexta" seguida de "feira". A certeza mínima é a da voz do dono (teste do nome, em Ajustes); sem teste, 0,6: com 0,9 uma em cada quatro chamadas se perdia
export const certeza = l => (l || []).reduce((m, w, i) => Math.max(m, w.word === 'sexta feira' ? w.conf : w.word === 'feira' && l[i - 1]?.word === 'sexta' ? Math.min(w.conf, l[i - 1].conf) : 0), 0);
export const chamou = (l, min = .6) => certeza(l) >= min;

export function criarOuvido({ aoChamar, aoPedido, aoNivel, aoNada, aoCair, limite = () => .6 }) {
  let prova = null, alto = 0;
  let ctx = null, mic = null, no = null, rec = null, ligando = null, modo = 'espera', mudo = false, resto = new Float32Array(0), k = 1, chao = .008, anel = [], fala = [], resta = 0, silencio = 0, voz = 0, tempo = 0, conferindo = 0, nome = false, suave = 0, baixos = [], pico = 0;
  const zera = () => { fala = []; voz = 0; silencio = 0; tempo = 0; };
  const muda = m => { modo = m; zera(); resta = 0; anel = []; pico = 0; };
  // disse o nome: o que vier na mesma frase já é o pedido
  function achou() { modo = 'pedido'; conferindo = 0; voz = 0; silencio = 0; tempo = 0; nome = true; aoChamar?.(); }
  function entrega() {
    const p = fala, ok = voz >= 4; if (ok) { nome = false; muda('espera'); return aoPedido(p, HZ); }
    if (nome) { nome = false; zera(); return; }   // disse só o nome: segue ouvindo o pedido
    muda('espera'); aoNada?.();
  }
  function quadro(f) { // 512 amostras, 32 ms
    let s = 0; for (const x of f) s += x * x;
    const r = Math.sqrt(s / f.length);
    // barulho do lugar: o ponto mais baixo do último 1,6 s (entre uma palavra e outra a voz cai até ele). Assim ele se acostuma logo com festa, rua e ventilador
    suave = suave * .6 + r * .4; baixos.push(suave); if (baixos.length > 50) baixos.shift(); const baixo = Math.min(...baixos); chao = r < chao ? chao * .9 + r * .1 : chao * .998 + Math.min(r, .1) * .002;
    if (modo === 'pedido') pico = Math.max(pico * .9985, suave);
    const temVoz = modo === 'pedido' ? suave > Math.max(.0045, Math.min(chao * 2.2, .02), baixo * 1.9, pico * .3) : r > Math.max(.0018, chao * 2.2);   // microfone fraco também conta
    if (prova) { alto = Math.max(alto, r); prova.nivel(Math.min(1, r * 9)); }
    if (modo === 'pedido') {
      aoNivel?.(Math.min(1, r * 9)); fala.push(f); tempo++; if (temVoz) { voz++; silencio = 0; } else silencio++;
      if ((voz >= 4 && silencio > 32) || (nome && voz < 4 && silencio > 20) || tempo > 625) entrega(); else if (voz < 4 && tempo > 250) { muda('espera'); aoNada?.(); }
      return;
    }
    if (temVoz) { if (!resta) { fala = anel.slice(); if (rec) fala.forEach(a => rec.acceptWaveformFloat(a.slice(), HZ)); } resta = 28; }
    anel.push(f); if (anel.length > 16) anel.shift(); if (!resta) return;
    fala.push(f); if (fala.length > 400) fala.shift(); resta--; if (!rec) return; if (conferindo > 0 && --conferindo === 0) { conferindo = -1; rec.acceptWaveformFloat(f.slice(), HZ); rec.retrieveFinalResult(); return; }
    rec.acceptWaveformFloat(f.slice(), HZ); if (!resta) { conferindo = -1; rec.retrieveFinalResult(); }
  }
  function som(d) { // qualquer taxa → 16 mil, em quadros de 512
    if (mudo) return; const t = new Float32Array(resto.length + d.length); t.set(resto); t.set(d, resto.length); const n = Math.floor(t.length / k / 512) * 512; if (!n) { resto = t; return; }
    const o = new Float32Array(n); for (let j = 0; j < n; j++) { const a = Math.floor(j * k), z = Math.max(a + 1, Math.floor((j + 1) * k)); let s = 0; for (let q = a; q < z; q++) s += t[q]; o[j] = s / (z - a); }
    resto = t.slice(Math.floor(n * k)); for (let j = 0; j < n; j += 512) quadro(o.slice(j, j + 512));
  }
  function desliga() { nome = false; mudo = false; muda('espera'); mic?.getTracks().forEach(x => { x.onended = null; x.stop(); }); no?.disconnect(); ctx?.close().catch(() => { }); mic = ctx = no = null; resto = new Float32Array(0); }
  async function microfone() {
    if (mic) return; mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });   // com cancelamento de eco o Android piora a voz que ele fala
    mic.getTracks().forEach(x => { x.onended = () => { desliga(); aoCair?.(); }; });   // o celular tirou o microfone (ligação, outro aplicativo)
    ctx = new (window.AudioContext || window.webkitAudioContext)(); k = ctx.sampleRate / HZ; no = ctx.createScriptProcessor(2048, 1, 1); const z = ctx.createGain(); z.gain.value = 0;
    ctx.createMediaStreamSource(mic).connect(no); no.connect(z); z.connect(ctx.destination); no.onaudioprocess = e => som(e.inputBuffer.getChannelData(0)); ctx.resume?.().catch(() => { });
  }
  async function reconhecedor() {
    if (rec) return; const m = await carrega(); if (rec) return; rec = new m.KaldiRecognizer(HZ, FRASES); rec.setWords(true);
    rec.on('result', e => { conferindo = 0; const l = e.result?.result || []; if (prova) { if (l.length) prova.ouviu(l, alto); alto = 0; return; } if (modo === 'espera' && !mudo && chamou(l, limite())) achou(); });
    rec.on('partialresult', e => { if (modo === 'espera' && !prova && !conferindo && /sexta feira/.test(e.result?.partial || '')) conferindo = 6; });   // espera a palavra acabar (0,2 s) antes de conferir
  }
  return {
    // sempre: fica esperando o nome; sem isso só grava o pedido de agora
    async ligar(sempre) { ligando ||= microfone().finally(() => { ligando = null; }); await ligando; if (sempre) await reconhecedor(); },
    pedido() { nome = false; muda('pedido'); },
    terminar() { if (modo === 'pedido') { nome = false; entrega(); } },
    calar(v) { if (mudo === v) return; mudo = v; resto = new Float32Array(0); if (v && modo === 'espera') muda('espera'); },   // enquanto ele fala, não se ouve
    espera() { nome = false; muda('espera'); }, acordar() { ctx?.resume?.().catch(() => { }); },
    desligar: desliga, provar(f) { prova = f; alto = 0; if (f) { mudo = false; muda('espera'); } }, get taxaMic() { return ctx?.sampleRate || 0; },
    get ligado() { return !!mic; }, get rodando() { return ctx?.state === 'running'; }, get modo() { return modo; }, get pronto() { return !!rec; },
    som, taxa(v) { k = v; }, reconhecedor,   // usados por testes/sexta-ouvido.py
  };
}
