// Voz do Sexta-feira: fala já gravada (sexta/voz), voz própria que roda no aparelho (kit/voz, sem limite) ou voz natural do Gemini. Voz do Google só se ele escolher.
// O som passa por um medidor: a esfera se mexe com a voz de verdade.
const PASTA = new URL('../voz/', import.meta.url).href;
export const VOZES = [['Charon', 'Natural, sereno'], ['Orus', 'Natural, firme'], ['Algieba', 'Natural, suave'], ['Iapetus', 'Natural, claro'], ['propria', 'Do aparelho dele, sem limite']];
// cada modelo tem o seu limite grátis: acabou um, vai para o próximo
const MODELOS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts'], cheio = {};
let ctx = null, atual = null, vez = 0, lista = null; const prontas = new Map(), fora = new Set();
// o que a voz lê errado, escrito como se fala (a tela continua normal): HR virava "hora"
export const paraFala = t => String(t).replace(/\bH\.?\s?R\b\.?/g, 'Agá Érre').replace(/\bHangel\b/g, 'Rangel').replace(/\bIMEI\b/g, 'imei').replace(/\bPDV\b/g, 'pê dê vê').replace(/\bIA\b/g, 'i á').replace(/\bPC\b/g, 'pê cê').replace(/\bPIN\b/g, 'pin');
export const codigo = t => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };   // o mesmo de kit/apresentacao

export function mesa() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume().catch(() => { }); } catch { } return ctx; }
['pointerdown', 'keydown'].forEach(e => addEventListener(e, mesa, { capture: true, passive: true }));   // o navegador só libera o som depois de um toque
async function liberada() { if (!mesa()) return false; for (let i = 0; i < 8 && ctx.state !== 'running'; i++) await new Promise(r => setTimeout(r, 50)); return ctx.state === 'running'; }

export function calarVoz() { vez++; const a = atual; atual = null; if (a) { a.onended = null; try { a.stop(); } catch { } } }
// som de central: tira o grave, realça a fala e soma um eco bem curto, como uma voz que vem da sala de controle
function central(de, para) {
  const f = (type, frequency, gain = 0, Q = .8) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = frequency; x.gain.value = gain; x.Q.value = Q; return x; };
  const a = f('highpass', 170), b = f('peaking', 2600, 4.5), c = f('lowpass', 7600), k = ctx.createDynamicsCompressor(); k.threshold.value = -24; k.ratio.value = 3.5; k.attack.value = .004; k.release.value = .16;
  de.connect(a); a.connect(b); b.connect(c); c.connect(k); k.connect(para);
  [[.017, .28], [.043, .15], [.079, .08]].forEach(([t, v]) => { const d = ctx.createDelay(.2), g = ctx.createGain(); d.delayTime.value = t; g.gain.value = v; k.connect(d); d.connect(g); g.connect(para); });
}
// toca e avisa quando acaba; devolve false se não deu para tocar
function tocar(som, eu, { nivel, fim, efeito }) {
  if (eu !== vez) return true;
  const s = ctx.createBufferSource(), m = ctx.createAnalyser(), d = new Uint8Array(m.fftSize = 512); s.buffer = som; efeito ? central(s, m) : s.connect(m); m.connect(ctx.destination); atual = s;
  const mede = () => { if (atual !== s) return; m.getByteTimeDomainData(d); let x = 0; for (const v of d) x += (v - 128) ** 2; nivel?.(Math.min(1, Math.sqrt(x / d.length) / 128 * 5.5)); requestAnimationFrame(mede); };
  s.onended = () => { if (atual !== s) return; atual = null; nivel?.(null); fim?.(); }; s.start(); mede(); return true;
}
export async function falarGravada(texto, o) {
  calarVoz(); const eu = vez, c = codigo(paraFala(texto));
  try {
    lista = lista || await fetch(PASTA + 'lista.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []); if (!lista.includes(c) || !await liberada()) return false;
    const r = await fetch(`${PASTA}${c}.mp3`); if (!r.ok) return false; return tocar(await ctx.decodeAudioData(await r.arrayBuffer()), eu, o);
  } catch { return false; }
}
// valor, data e hora do jeito que se fala: "R$ 1.250,50" → "1250 reais e 50 centavos", "22/12" → "22 de dezembro", "15:30" → "15 e 30"
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const lido = t => paraFala(t).replace(/Agá Érre/g, 'ága érre').replace(/\u00a0/g, ' ')
  .replace(/R\$\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{2}))?/g, (_, r, c) => { r = +r.replace(/\./g, ''); c = +c || 0; const a = r ? `${r} ${r === 1 ? 'real' : 'reais'}` : '', b = c ? `${c} ${c === 1 ? 'centavo' : 'centavos'}` : ''; return [a, b].filter(Boolean).join(' e ') || 'zero reais'; })
  .replace(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/g, (x, d, m, y) => MESES[m - 1] && d <= 31 ? `${+d === 1 ? 'primeiro' : +d} de ${MESES[m - 1]}${y ? ` de ${y}` : ''}` : x)
  .replace(/\b(\d{1,2})(?:h|:)(\d{2})\b/g, (_, h, m) => +m ? `${+h} e ${+m}` : `${+h} ${+h === 1 ? 'hora' : 'horas'}`).replace(/\b(\d{1,2})h\b/g, (_, h) => `${+h} ${+h === 1 ? 'hora' : 'horas'}`)
  .replace(/(\d)\s*%/g, '$1 por cento').replace(/\b(\d+)x\b/g, '$1 vezes').replace(/(\d)\.(?=\d{3}\b)/g, '$1').replace(/\bIAs?\b/g, 'i á').replace(/\bWhatsApp\b/gi, 'uóts-ap').replace(/\bPix\b/gi, 'pics').replace(/[“”"*_#`>()]/g, ' ').replace(/ · |\n+/g, '. ').replace(/\s+/g, ' ').trim();
// a voz própria baixa uma vez (cerca de 25 MB) e fica guardada no aparelho
let trab = null, num = 0; const espera = new Map(), avisos = new Set(); export let vozPronta = false;
export const aoBaixarVoz = f => avisos.add(f);
function trabalhador() {
  if (trab) return trab; const u = new URL('../../kit/voz/trabalhador.js?v=1', import.meta.url).href;
  trab = new Worker(URL.createObjectURL(new Blob([`import ${JSON.stringify(u)};`], { type: 'text/javascript' })), { type: 'module' });   // por blob ele usa o sw.js desta página e abre sem internet
  trab.onmessage = ({ data: d }) => { if (d.baixando != null) return avisos.forEach(f => f(d.baixando)); if (!d.erro && !vozPronta) { vozPronta = true; avisos.forEach(f => f(100)); } const e = espera.get(d.id); espera.delete(d.id); e?.(d); };
  trab.onerror = () => { trab = null; espera.forEach(f => f({ erro: 1 })); espera.clear(); }; return trab;
}
const gera = (texto, ritmo) => new Promise(ok => { const id = ++num; espera.set(id, ok); try { trabalhador().postMessage({ id, texto, ritmo }); } catch { espera.delete(id); ok({ erro: 1 }); } });
export const prepararVoz = () => vozPronta ? Promise.resolve(true) : gera('').then(d => !d.erro);
// fala frase por frase: a primeira sai logo e as outras vão sendo feitas enquanto ele fala
export async function falarPropria(texto, { ritmo = 1, fim, ...o }) {
  calarVoz(); const eu = vez; if (!vozPronta || !await liberada()) return false; if (eu !== vez) return true;
  const fr = (lido(texto).match(/[^.!?;]+[.!?;]*/g) || []).map(x => x.trim()).filter(x => /[\wà-ú]/i.test(x)); if (!fr.length) return false;
  const p1 = fr[0].length > 45 ? fr[0].search(/[,:](?=\s)/) : -1; if (p1 > 5) fr.splice(0, 1, fr[0].slice(0, p1 + 1), fr[0].slice(p1 + 1).trim());   // começo curto: a voz sai mais cedo
  const sons = fr.map(x => gera(x, ritmo)), p = await sons[0]; if (eu !== vez) return true; if (p.erro) return false;
  const buf = d => { const b = ctx.createBuffer(1, d.som.length + 2600, d.hz); b.copyToChannel(d.som, 0); return b; };
  const toca = async i => { if (eu !== vez) return; if (i >= sons.length) return fim?.(); const d = await sons[i]; if (eu !== vez) return; if (!i) o.comecou?.(); if (d.erro) return toca(i + 1); tocar(buf(d), eu, { ...o, fim: () => toca(i + 1) }); };
  toca(0); return true;
}
const JEITO = 'Português do Brasil, sotaque neutro. Assistente de uma sala de controle: homem adulto, educado, calmo, seguro, ritmo ágil e um humor seco bem leve, sem exagero e sem animação de propaganda.';
// falas curtas que se repetem ficam guardadas no aparelho: saem na hora e não gastam o limite
const GUARDA = 'hr-falas-1', chaveFala = k => `${PASTA}guardada/${codigo(k)}`;
async function guardada(k) { if (prontas.has(k)) return prontas.get(k); try { const r = await (await caches.open(GUARDA)).match(chaveFala(k)); return r ? new Int16Array(await r.arrayBuffer()) : null; } catch { return null; } }
async function guarda(k, texto, pcm) {
  if (prontas.size > 12) prontas.delete(prontas.keys().next().value); prontas.set(k, pcm); if (/\d/.test(texto) || texto.length > 140) return;
  try { const c = await caches.open(GUARDA), ks = await c.keys(); if (ks.length > 80) await c.delete(ks[0]); await c.put(chaveFala(k), new Response(pcm.slice().buffer)); } catch { }
}
// toca o som conforme ele chega: não espera a frase inteira ficar pronta
function fluxo(eu, { nivel, fim, efeito, comecou }) {
  const entra = ctx.createGain(), m = ctx.createAnalyser(), d = new Uint8Array(m.fftSize = 512), nos = new Set(); efeito ? central(entra, m) : entra.connect(m); m.connect(ctx.destination); let quando = 0, fechou = false;
  const eu2 = { onended: null, stop() { nos.forEach(n => { n.onended = null; try { n.stop(); } catch { } }); nos.clear(); } }; atual = eu2;
  const mede = () => { if (atual !== eu2) return; m.getByteTimeDomainData(d); let x = 0; for (const v of d) x += (v - 128) ** 2; nivel?.(Math.min(1, Math.sqrt(x / d.length) / 128 * 5.5)); requestAnimationFrame(mede); }; mede();
  const acaba = () => { if (atual !== eu2 || !fechou || nos.size) return; atual = null; nivel?.(null); fim?.(); };
  return {
    poe(pcm, hz) { if (eu !== vez || !pcm.length) return; const b = ctx.createBuffer(1, pcm.length, hz), f = b.getChannelData(0); for (let i = 0; i < pcm.length; i++) f[i] = pcm[i] / 32768; const n = ctx.createBufferSource(); n.buffer = b; n.connect(entra); if (!quando) comecou?.(); quando = Math.max(quando, ctx.currentTime + .04); n.start(quando); quando += b.duration; nos.add(n); n.onended = () => { nos.delete(n); acaba(); }; },
    fecha() { fechou = true; acaba(); },
  };
}
const pcmDe = (b64, mime) => { const b = Uint8Array.from(atob(b64), x => x.charCodeAt(0)); let o = 0, hz = +(/rate=(\d+)/.exec(mime || '')?.[1] || 24000); if (String.fromCharCode(...b.slice(0, 4)) === 'RIFF') { const v = new DataView(b.buffer); hz = v.getUint32(24, true); o = 12; while (o < b.length - 8 && String.fromCharCode(...b.slice(o, o + 4)) !== 'data') o += 8 + v.getUint32(o + 4, true); o += 8; } const n = (b.length - o) >> 1; return { pcm: new Int16Array(b.buffer.slice(o, o + n * 2)), hz }; };
export async function falarNatural(texto, { chave, voz = 'Charon', ...o }) {
  texto = paraFala(texto); if (!chave || texto.length > 900) return false;
  calarVoz(); const eu = vez, k = voz + '|' + texto; if (!await liberada()) return false; const ja = await guardada(k); if (eu !== vez) return true;
  if (ja) { const f = fluxo(eu, o); f.poe(ja, 24000); f.fecha(); return true; }
  for (const m of MODELOS) {
    if (fora.has(m) || cheio[m] > Date.now()) continue; const ctl = new AbortController(); let to = setTimeout(() => ctl.abort(), 5000), f = null; const novo = /3\.8/.test(m);   // 5 s para a primeira sílaba
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:streamGenerateContent?alt=sse`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [novo ? { text: texto, speech_metadata: { style: JEITO } } : { text: `Diga em voz alta. ${JEITO}: ${texto}` }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: novo ? { voice: voz } : { prebuiltVoiceConfig: { voiceName: voz } } } } }) });
      if (eu !== vez) { ctl.abort(); return true; }
      if (!r.ok) { if (r.status === 404 || r.status === 400) fora.add(m); else if (r.status === 429) { const j = await r.text().catch(() => ''); cheio[m] = Date.now() + (/per ?day/i.test(j) ? 36e5 : 6e4); } else return false; continue; }
      const l = r.body.getReader(), dec = new TextDecoder(), peda = []; let buf = '', taxa = 24000;
      const linha = x => { if (!x.startsWith('data:')) return; let j; try { j = JSON.parse(x.slice(5)); } catch { return; } for (const p of j.candidates?.[0]?.content?.parts || []) if (p.inlineData?.data) { clearTimeout(to); const a = pcmDe(p.inlineData.data, p.inlineData.mimeType); taxa = a.hz; peda.push(a.pcm); (f ||= fluxo(eu, o)).poe(a.pcm, a.hz); } };
      for (; ;) { const { done, value } = await l.read(); if (eu !== vez) { l.cancel().catch(() => { }); return true; } if (done) break; buf += dec.decode(value, { stream: true }); const ls = buf.split(/\r?\n/); buf = ls.pop(); ls.forEach(linha); } linha(buf);
      if (!f) continue; f.fecha(); const n = peda.reduce((a, b) => a + b.length, 0), tudo = new Int16Array(n); let i = 0; for (const p of peda) { tudo.set(p, i); i += p.length; } if (taxa === 24000) guarda(k, texto, tudo); return true;
    } catch { if (eu !== vez) return true; if (f) { f.fecha(); return true; } return false; } finally { clearTimeout(to); }
  }
  return false;
}
