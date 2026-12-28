// HR Smart · voz própria: roda dentro do aparelho, sem internet, sem limite e sem a voz do Google.
// Voz "Faber" (Piper, português do Brasil, CC0). Pronúncia: espeak-ng (GPL-3). Motor: onnxruntime-web (MIT). Ver LEIA-ME.md.
import createPiperPhonemize from './espeak.js?v=1';
import * as ort from './ort.wasm.min.mjs?v=1';
const AQUI = new URL('./', import.meta.url).href, CACHE = 'hr-voz-1', TAM = { 'faber.onnx': 18681781, 'ort-wasm-simd-threaded.wasm': 14848852, 'espeak.data': 0, 'espeak.wasm': 635212 };
let sessao = null, partes = {}, ligando = null;
// baixa uma vez e guarda no aparelho; as atualizações do Sexta-feira não apagam
async function pega(nome, conta) {
  const u = AQUI + nome; let c = null; try { c = await caches.open(CACHE); const r = await c.match(u); if (r) return r.arrayBuffer(); } catch { }
  const r = await fetch(u); if (!r.ok) throw new Error('voz ' + r.status); const l = r.body.getReader(), p = []; let n = 0;
  for (; ;) { const { done, value } = await l.read(); if (done) break; p.push(value); n += value.length; conta?.(value.length); }
  const b = new Uint8Array(n); let i = 0; for (const x of p) { b.set(x, i); i += x.length; } try { await c?.put(u, new Response(b.slice().buffer)); } catch { } return b.buffer;
}
const liga = () => ligando ||= (async () => {
  const tot = Object.values(TAM).reduce((a, b) => a + b, 0); let ja = 0, ult = 0; const conta = n => { ja += n; const p = Math.min(99, Math.round(ja / tot * 100)); if (p !== ult) postMessage({ baixando: ult = p }); };
  const [m, w, ed, ew] = await Promise.all(['faber.onnx', 'ort-wasm-simd-threaded.wasm', 'espeak.data', 'espeak.wasm'].map(f => pega(f, conta))); partes = { ed, ew };
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = w; ort.env.wasm.wasmPaths = { mjs: AQUI + 'ort-wasm-simd-threaded.mjs' }; ort.env.logLevel = 'error';
  sessao = await ort.InferenceSession.create(new Uint8Array(m), { executionProviders: ['wasm'] });
})().catch(e => { ligando = null; throw e; });
// texto → números dos sons (o programa de pronúncia roda uma vez por frase)
const sons = texto => new Promise((ok, erro) => {
  createPiperPhonemize({ print: l => { try { ok(JSON.parse(l).phoneme_ids); } catch (e) { erro(e); } }, printErr: () => { }, wasmBinary: partes.ew, getPreloadedPackage: () => partes.ed.slice(0), locateFile: f => AQUI + f })
    .then(m => { m.callMain(['-l', 'pt-br', '--input', JSON.stringify([{ text: texto }]), '--espeak_data', '/espeak-ng-data']); setTimeout(() => erro(new Error('sem pronúncia')), 3000); }).catch(erro);
});
let fila = Promise.resolve();
onmessage = ({ data: { id, texto, ritmo = 1 } }) => {
  fila = fila.then(async () => {
    try {
      await liga(); if (!texto) return postMessage({ id, pronta: 1 });
      const ids = await sons(texto), T = ort.Tensor, r = await sessao.run({ input: new T('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), input_lengths: new T('int64', BigInt64Array.from([BigInt(ids.length)])), scales: new T('float32', Float32Array.from([.5, ritmo, .65])) });
      const som = new Float32Array(Object.values(r)[0].data); postMessage({ id, som, hz: 22050 }, [som.buffer]);
    } catch (e) { postMessage({ id, erro: String(e?.message || e) }); }
  });
};
