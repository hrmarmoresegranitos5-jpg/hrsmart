// Consumo do Firestore no avisos-worker com o Google imitado: conta, limite do dia, cache, aviso de 80% e 100% sem repetir, e sem chave. node testes/uso-banco.mjs
import fs from 'node:fs'; import crypto from 'node:crypto';
let ruim = 0; const ok = (n, c, x) => { ruim += !c; console.log(c ? 'ok ' : 'ERRO', n, c ? '' : JSON.stringify(x)); };
fs.writeFileSync('/tmp/_uso.mjs', fs.readFileSync('avisos-worker/worker.js')); const W = (await import('/tmp/_uso.mjs?' + Date.now())).default;
const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
const ec = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).publicKey.export({ format: 'jwk' }), b = s => Buffer.from(s, 'base64url'), p256dh = Buffer.concat([Buffer.from([4]), b(ec.x), b(ec.y)]).toString('base64url');
const M = new Map(), kv = { async get(k) { return M.get(k)?.v ?? null; }, async put(k, v, o) { M.set(k, { v, ...o }); }, async delete(k) { M.delete(k); }, async list({ prefix }) { return { list_complete: true, keys: [...M].filter(([k]) => k.startsWith(prefix)).map(([name, x]) => ({ name, metadata: x.metadata })) }; } };
M.set('hr:1', { v: '1', metadata: { sub: { endpoint: 'https://push.exemplo/1', keys: { p256dh, auth: crypto.randomBytes(16).toString('base64url') } }, email: 'h@x.com' } });
let leit = 31000, gb = 5e7, push = 0, google = 0, papel = 200, pushSt = 201, novo = true; const pers = [];
globalThis.fetch = async (u, o) => { u = String(u); const J = (x, s = 200) => new Response(JSON.stringify(x), { status: s });
  if (u.includes('push.exemplo')) { push++; return new Response('', { status: pushSt }); }
  if (u.includes('accounts:lookup')) return J({ users: [{ email: JSON.parse(o.body).idToken === 'bom' ? 'h@x.com' : 'outro@x.com' }] });
  if (u.includes('hrsm/config')) return J({ fields: { admins: { arrayValue: { values: [{ stringValue: 'h@x.com' }] } } } });
  if (u.includes('oauth2')) return J({ access_token: 't', expires_in: 3600 });
  if (u.includes('monitoring')) { google++; if (papel !== 200) return J({}, papel); const q = new URL(u).searchParams, f = q.get('filter'), dia = q.get('aggregation.alignmentPeriod') === '86400s', fim = Date.parse(q.get('interval.endTime')); pers.push(q.get('aggregation.perSeriesAligner'));
    if (f.includes('ops_count') && !novo) return J({}, 404); const v = f.includes('storage') ? gb : f.includes('read') ? leit : f.includes('write') ? 900 : 12;
    return J({ timeSeries: [{ points: dia ? Array.from({ length: 29 }, (_, i) => ({ interval: { endTime: new Date(fim - i * 864e5).toISOString() }, value: { int64Value: '1000' } })) : [{ interval: { endTime: new Date(fim).toISOString() }, value: { int64Value: String(v) } }] }] }); }
  throw new Error(u); };
const env = { AVISOS: kv, VAPID_D: crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' }).d, USO_CONTA: JSON.stringify({ client_email: 'uso@x', private_key: privateKey }) };
const sub = crypto.webcrypto.subtle, orig = sub.importKey.bind(sub); sub.importKey = (f, k, a, e, u) => f === 'jwk' && a.name === 'ECDSA' ? orig('jwk', crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' }), a, e, u) : orig(f, k, a, e, u);   // a chave privada de verdade só existe na Cloudflare
const pede = async (t, e = env) => { const r = await W.fetch(new Request('https://w/hr/uso', { method: 'POST', body: JSON.stringify({ idToken: t }) }), e, { waitUntil() { } }); return [r.status, await r.json()]; };
const cron = async (c = '*/30 * * * *', e = env) => { const l = []; await W.scheduled({ cron: c, scheduledTime: Date.now() }, e, { waitUntil: p => l.push(p) }); await Promise.all(l); };
let [s, j] = await pede('ruim'); ok('só admin lê', s === 403, [s, j]);
[s, j] = await pede('bom', { ...env, USO_CONTA: undefined }); ok('sem chave avisa que falta', s === 200 && j.falta === 1, j); await cron(undefined, { ...env, USO_CONTA: undefined }); ok('sem chave o vigia fica quieto', !google && !push);
[s, j] = await pede('bom'); ok('hoje', s === 200 && j.hoje.l === 31000 && j.hoje.g === 900 && j.hoje.x === 12 && j.hoje.b === 5e7, j.hoje); ok('29 dias em ordem', j.dias.length === 29 && j.dias[0].d < j.dias[28].d && j.dias[0].l === 1000, j.dias.length);
const la = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour12: false, hour: '2-digit', minute: '2-digit' }); ok('zera à meia-noite do Pacífico', [j.zero, j.volta].every(t => /^(00|24):00$/.test(la.format(t))) && j.volta > Date.now(), [la.format(j.zero), la.format(j.volta)]);
let n = google; await pede('bom'); ok('guarda por 10 min', google === n); ok('não devolve a chave', !JSON.stringify(j).includes('PRIVATE'));
await cron(); ok('62% não avisa', !push); leit = 40000; pushSt = 500; await cron(); ok('80% tenta, e insiste uma vez', push === 2); pushSt = 201; await cron(); ok('não entregou: tenta de novo', push === 3, push); await cron(); ok('80% uma vez só', push === 3, push);
leit = 51000; await cron(); await cron(); ok('100% avisa uma vez', push === 4, push); gb = 9e8; await cron(); await cron(); ok('espaço em 83% avisa uma vez', push === 5, push);
novo = false; leit = 777; M.delete('uso:ult'); [s, j] = await pede('bom'); ok('nome antigo da medida', j.hoje.l === 777, j.hoje); papel = 403; M.delete('uso:ult'); [s, j] = await pede('bom'); ok('papel errado explica', s === 502 && /Leitor/.test(j.erro), j);
console.log('problemas:', ruim); process.exit(ruim ? 1 : 0);
