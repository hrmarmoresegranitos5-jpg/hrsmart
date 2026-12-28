// HR Smart · Sexta-feira — ouvido do navegador no celular: ouve "Sexta-feira" dentro do aparelho (Vosk, grátis, sem internet) e grava o pedido.
// Não usa o ouvido do Chrome, que apita toda vez que liga. Mesma conta do app Android (OuvidoVosk.java). Nada sai do celular antes de ele ser chamado.
const FRASES = '["sexta feira", "segunda feira", "terça feira", "quarta feira", "quinta feira", "sexta", "feira", "[unk]"]', AQUI = new URL('../../kit/ouvido/', import.meta.url).href, HZ = 16000;
// pedidos comuns entendidos no próprio celular, sem esperar a internet. Só os que consultam ou cancelam: "sim" e pagamento continuam passando pela IA
const COMANDOS = ['bom dia', 'boa tarde', 'boa noite', 'quem está devendo', 'quem tá devendo', 'me dá um resumo', 'quanto entrou este mês', 'quanto entrou esse mês', 'quais são os pedidos', 'meus lembretes', 'o que eu tenho para hoje', 'o que eu tenho pra hoje', 'cobra todo mundo', 'cancela', 'não'];
export const comandoCerto = (l, min = .85) => { const w = (l || []).filter(x => !(x.word === 'sexta feira')), i = w.findIndex(x => x.word === 'feira'), r = i > 0 && w[i - 1].word === 'sexta' ? w.slice(i + 1) : w; const t = r.map(x => x.word).join(' '); return r.length && r.every(x => x.conf >= min) && COMANDOS.includes(t) ? t : ''; };
let modelo = null;
const carrega = () => modelo ||= (async () => {
  if (!window.Vosk) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = AQUI + 'vosk.js?v=1'; s.onload = ok; s.onerror = () => no(new Error('sem o ouvido')); document.head.append(s); });
  return window.Vosk.createModel(AQUI + 'pt.tar.gz', -1);
})().catch(e => { modelo = null; throw e; });
// "sexta" seguida de "feira", as duas com certeza alta
export const chamou = (l, min = .9) => (l || []).some((w, i) => w.word === 'sexta feira' ? w.conf >= min : w.word === 'feira' && l[i - 1]?.word === 'sexta' && Math.min(w.conf, l[i - 1].conf) >= min);

export function criarOuvido({ aoChamar, aoPedido, aoNivel, aoNada, aoEntregar }) {
  let ctx = null, mic = null, no = null, rec = null, rec2 = null, espera2 = null, ligando = null, modo = 'espera', mudo = false, resto = new Float32Array(0), k = 1, chao = .008, anel = [], fala = [], resta = 0, silencio = 0, voz = 0, tempo = 0, conferindo = false, nome = false, vozTudo = 0;
  const zera = () => { fala = []; voz = 0; silencio = 0; tempo = 0; };
  const muda = m => { modo = m; zera(); resta = 0; anel = []; };
  // disse o nome: o que vier na mesma frase já é o pedido
  function achou() { if (rec2) fala.forEach(a => rec2.acceptWaveformFloat(a.slice(), HZ)); modo = 'pedido'; voz = 0; silencio = 0; tempo = 0; nome = true; aoChamar?.(); }
  function entrega() {
    const p = fala, ok = voz >= 4; if (ok) { nome = false; muda('espera'); aoEntregar?.(); return entendeAqui().then(t => aoPedido(p, HZ, t)); }
    if (nome) { nome = false; if (vozTudo >= 34) { const l = p; muda('espera'); aoEntregar?.(); return entendeAqui().then(t => aoPedido(l, HZ, t)); } if (rec2) entendeAqui(); zera(); return; }   // disse só o nome: segue ouvindo o pedido
    muda('espera'); aoNada?.();
  }
  const entendeAqui = () => rec2 ? new Promise(ok => { const to = setTimeout(() => { espera2 = null; ok(''); }, 700); espera2 = l => { clearTimeout(to); espera2 = null; ok(comandoCerto(l)); }; rec2.retrieveFinalResult(); }) : Promise.resolve('');
  function quadro(f) { // 512 amostras, 32 ms
    let s = 0; for (const x of f) s += x * x;
    const r = Math.sqrt(s / f.length), temVoz = r > Math.max(.0045, chao * 2.2); chao = r < chao ? chao * .9 + r * .1 : chao * .998 + Math.min(r, .1) * .002;
    if (modo === 'pedido') {
      aoNivel?.(Math.min(1, r * 9)); fala.push(f); rec2?.acceptWaveformFloat(f.slice(), HZ); tempo++; if (temVoz) { voz++; vozTudo++; silencio = 0; } else silencio++;
      if ((voz >= 4 && silencio > 28) || (nome && voz < 4 && silencio > 20) || tempo > 780) entrega(); else if (voz < 4 && tempo > 250) { muda('espera'); aoNada?.(); }
      return;
    }
    if (temVoz) { if (!resta) { vozTudo = 0; fala = anel.slice(); if (rec) fala.forEach(a => rec.acceptWaveformFloat(a.slice(), HZ)); } resta = 28; vozTudo++; }
    anel.push(f); if (anel.length > 16) anel.shift(); if (!resta) return;
    fala.push(f); if (fala.length > 400) fala.shift(); resta--; if (!rec) return;
    rec.acceptWaveformFloat(f.slice(), HZ); if (!resta) rec.retrieveFinalResult();
  }
  function som(d) { // qualquer taxa → 16 mil, em quadros de 512
    if (mudo) return; const t = new Float32Array(resto.length + d.length); t.set(resto); t.set(d, resto.length); const n = Math.floor(t.length / k / 512) * 512; if (!n) { resto = t; return; }
    const o = new Float32Array(n); for (let j = 0; j < n; j++) { const a = Math.floor(j * k), z = Math.max(a + 1, Math.floor((j + 1) * k)); let s = 0; for (let q = a; q < z; q++) s += t[q]; o[j] = s / (z - a); }
    resto = t.slice(Math.floor(n * k)); for (let j = 0; j < n; j += 512) quadro(o.slice(j, j + 512));
  }
  async function microfone() {
    if (mic) return; mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });   // com cancelamento de eco o Android piora a voz que ele fala
    ctx = new (window.AudioContext || window.webkitAudioContext)(); k = ctx.sampleRate / HZ; no = ctx.createScriptProcessor(2048, 1, 1); const z = ctx.createGain(); z.gain.value = 0;
    ctx.createMediaStreamSource(mic).connect(no); no.connect(z); z.connect(ctx.destination); no.onaudioprocess = e => som(e.inputBuffer.getChannelData(0)); ctx.resume?.().catch(() => { });
  }
  async function reconhecedor() {
    if (rec) return; const m = await carrega(); if (rec) return; rec = new m.KaldiRecognizer(HZ, FRASES); rec.setWords(true);
    rec2 = new m.KaldiRecognizer(HZ, JSON.stringify([...COMANDOS, 'sexta feira', '[unk]'])); rec2.setWords(true); let junto = []; rec2.on('result', e => { junto.push(...(e.result?.result || [])); if (espera2) { const l = junto; junto = []; espera2(l); } else if (modo === 'espera') junto = []; });
    rec.on('result', e => { conferindo = false; if (modo === 'espera' && !mudo && chamou(e.result?.result)) achou(); });
    rec.on('partialresult', e => { if (modo === 'espera' && !conferindo && /sexta feira/.test(e.result?.partial || '')) { conferindo = true; rec.retrieveFinalResult(); } });
  }
  return {
    // sempre: fica esperando o nome; sem isso só grava o pedido de agora
    async ligar(sempre) { ligando ||= microfone().finally(() => { ligando = null; }); await ligando; if (sempre) await reconhecedor(); },
    pedido() { nome = false; muda('pedido'); },
    terminar() { if (modo === 'pedido') { nome = false; entrega(); } },
    calar(v) { if (mudo === v) return; mudo = v; resto = new Float32Array(0); if (v && modo === 'espera') muda('espera'); },   // enquanto ele fala, não se ouve
    espera() { nome = false; muda('espera'); }, acordar() { ctx?.resume?.().catch(() => { }); },
    desligar() { nome = false; muda('espera'); mic?.getTracks().forEach(x => x.stop()); no?.disconnect(); ctx?.close().catch(() => { }); mic = ctx = no = null; resto = new Float32Array(0); },
    get ligado() { return !!mic; }, get rodando() { return ctx?.state === 'running'; }, get modo() { return modo; }, get pronto() { return !!rec; },
    som, taxa(v) { k = v; }, reconhecedor,   // usados por testes/sexta-ouvido.py
  };
}
