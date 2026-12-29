// Aviso "Teste grátis começou" no hrsmart-avisos: só avisa quando o servidor do provedor confirma. Uso: node testes/provedor-aviso-teste.mjs
import fs from 'node:fs';
fs.writeFileSync('/tmp/hr-av-prov.mjs', fs.readFileSync(new URL('../avisos-worker/worker.js', import.meta.url), 'utf8')); const w = (await import('/tmp/hr-av-prov.mjs')).default;
let ruim = 0, l = [], ped = null; const ok = (n, c, x = '') => { ruim += !c; console.log(c ? 'ok  ' : 'ERRO', n, c ? '' : JSON.stringify(x)); }, kv = new Map();
globalThis.fetch = async (u, o) => { ped = { u: String(u), o }; return Response.json({ l }); };
const env = { AVISOS: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); }, list: async () => ({ keys: [], list_complete: true }) } };
const manda = async b => { const r = await w.fetch(new Request('https://x/hr/provedor', { method: 'POST', headers: { Origin: 'https://hrsmart.app.br' }, body: JSON.stringify(b) }), env, { waitUntil() { } }); return { s: r.status, ...await r.json() }; };
ok('sem login não avisa', (await manda({})).s === 401); ok('sem teste novo não avisa', (await manda({ idToken: 't' })).s === 404);
l = [{ slug: 'a', nome: 'A', teste: Date.now() - 36e5 }]; ok('teste antigo não avisa', (await manda({ idToken: 't' })).s === 404);
l = [{ slug: 'net', nome: 'Net', teste: Date.now() }]; let r = await manda({ idToken: 't' }); ok('teste novo passa e confere no servidor certo', r.ok && ped.u === 'https://hrsmart-provedor.giliardhangel18.workers.dev/minhas' && JSON.parse(ped.o.body).k === 't', r);
kv.set('tp:net', '1'); r = await manda({ idToken: 't' }); ok('não repete', r.repetido, r); console.log('problemas:', ruim); process.exit(ruim ? 1 : 0);
