// Voz do Sexta-feira. Ordem: 1) fala já gravada (Antônio, sexta/voz) 2) voz natural do Gemini, com a chave dele 3) quem chamou usa a voz do aparelho.
// O som passa por um medidor: a esfera se mexe com a voz de verdade.
const PASTA = new URL('../voz/', import.meta.url).href;
export const VOZES = [['Charon', 'Sereno'], ['Orus', 'Firme'], ['Algieba', 'Suave'], ['Iapetus', 'Claro']];
const MODELOS = ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts'];
let ctx = null, atual = null, vez = 0, lista = null, descanso = 0; const prontas = new Map(), fora = new Set();
// o que a voz lê errado, escrito como se fala (a tela continua normal): HR virava "hora"
export const paraFala = t => String(t).replace(/\bH\.?\s?R\b\.?/g, 'Agá Érre').replace(/\bHangel\b/g, 'Rangel').replace(/\bIMEI\b/g, 'imei').replace(/\bPDV\b/g, 'pê dê vê').replace(/\bIA\b/g, 'i á').replace(/\bPC\b/g, 'pê cê').replace(/\bPIN\b/g, 'pin');
export const codigo = t => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };   // o mesmo de kit/apresentacao

function mesa() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume().catch(() => { }); } catch { } return ctx; }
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
export async function falarNatural(texto, { chave, voz = 'Charon', ...o }) {
  texto = paraFala(texto);
  if (!chave || Date.now() < descanso || texto.length > 900) return false;
  calarVoz(); const eu = vez, k = voz + texto; if (!await liberada()) return false;
  if (prontas.has(k)) return tocar(prontas.get(k), eu, o);
  for (const m of MODELOS) {
    if (fora.has(m)) continue; const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 4000 + texto.length * 25);
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
        body: JSON.stringify({ contents: [{ parts: [{ text: `Diga em português do Brasil, com sotaque neutro, como o assistente de uma sala de controle: homem adulto, educado, calmo, seguro, ritmo ágil e um humor seco bem leve, sem exagero e sem animação de propaganda: ${texto}` }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } } } } }) });
      if (eu !== vez) return true;
      if (!r.ok) { if (r.status === 404 || r.status === 400) { fora.add(m); continue; } if (r.status === 429) descanso = Date.now() + 60e3; return false; }   // limite grátis: 1 minuto com a voz do aparelho
      const j = await r.json(), p = (j.candidates?.[0]?.content?.parts || []).find(x => x.inlineData)?.inlineData; if (!p) return false;
      const b = Uint8Array.from(atob(p.data), x => x.charCodeAt(0)); let som;
      if (/wav|mpeg|mp3|ogg/i.test(p.mimeType) || String.fromCharCode(...b.slice(0, 4)) === 'RIFF') som = await ctx.decodeAudioData(b.buffer);
      else { const v = new DataView(b.buffer), n = b.length >> 1; som = ctx.createBuffer(1, n, +(/rate=(\d+)/.exec(p.mimeType)?.[1] || 24000)); const f = som.getChannelData(0); for (let i = 0; i < n; i++) f[i] = v.getInt16(i * 2, true) / 32768; }
      if (prontas.size > 12) prontas.delete(prontas.keys().next().value); prontas.set(k, som); return tocar(som, eu, o);
    } catch { if (eu !== vez) return true; return false; } finally { clearTimeout(to); }
  }
  return false;
}
