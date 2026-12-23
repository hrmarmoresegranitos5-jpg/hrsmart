// HR Smart · Avisos no celular (Web Push) — barbearia e próximos sistemas
// Rotas:  GET /chave · POST /inscrever · POST /sair · POST /avisar · POST /teste
//         POST /ouvir (áudio do cliente → texto, Whisper na Cloudflare; o áudio não é guardado). Precisa do vínculo AI.
//         HR Smart: POST /hr/inscrever (painel, só admin) · POST /hr/teste · POST /hr/pedido (sistemas avisam que mandaram pedido)
// Precisa: KV com o nome AVISOS e o segredo VAPID_D (chave privada). Nada de cliente fica guardado aqui além da inscrição do aparelho.
const PROJETO = 'hr-smart-barbearia';
const API_KEY = 'AIzaSyAIqfm-0E_aEMCpSFMURfrhifI1XFhqK1E'; // chave pública do Firebase (a mesma do site)
const VAPID = { x: 'x7vLYEvVelH_3SQQaUHd05MpzRw3uzfKi7C3ao7GjGM', y: 'kXcKhLn_44sHU3-HADHaUeWeXQLn-aI3-m1dPkNhGQE', pub: 'BMe7y2BL1XpR_90kEGlB3dOTKc0cN7s3youwt2qOxoxjkXcKhLn_44sHU3-HADHaUeWeXQLn-aI3-m1dPkNhGQE' };
const CONTATO = 'mailto:hrmarmoresegranitos5@gmail.com';
const ORIGENS = ['https://hrmarmoresegranitos5-jpg.github.io', 'https://hrsmart.app.br', 'http://localhost:8765'];

const b64u = {
  enc: b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec: s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; },
};
const junta = (...ps) => { const n = ps.reduce((t, p) => t + p.length, 0), o = new Uint8Array(n); let i = 0; for (const p of ps) { o.set(p, i); i += p.length; } return o; };
const txt = s => new TextEncoder().encode(s);

// ---------- VAPID (quem está mandando) ----------
let chaveVapid;
async function jwtVapid(endpoint, env) {
  chaveVapid = chaveVapid || await crypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', x: VAPID.x, y: VAPID.y, d: env.VAPID_D, ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const cab = b64u.enc(txt(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const corpo = b64u.enc(txt(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: CONTATO })));
  const ass = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, chaveVapid, txt(cab + '.' + corpo));
  return `${cab}.${corpo}.${b64u.enc(ass)}`;
}

// ---------- Criptografia da mensagem (RFC 8291, aes128gcm) ----------
async function hkdf(salt, ikm, info, bytes) {
  const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, bytes * 8));
}
export async function cifrar(sub, mensagem) {
  const uaPub = b64u.dec(sub.keys.p256dh), auth = b64u.dec(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(auth, ecdh, junta(txt('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, txt('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, txt('Content-Encoding: nonce\0'), 12);
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const claro = junta(txt(mensagem), new Uint8Array([2]));
  const cifra = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, claro));
  const rs = new Uint8Array([0, 0, 16, 0]); // 4096
  return junta(salt, rs, new Uint8Array([asPub.length]), asPub, cifra);
}
async function enviar(sub, dados, env) {
  const corpo = await cifrar(sub, JSON.stringify(dados));
  const r = await fetch(sub.endpoint, {
    method: 'POST', body: corpo,
    headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '7200', Urgency: 'high', Authorization: `vapid t=${await jwtVapid(sub.endpoint, env)}, k=${VAPID.pub}` },
  });
  return r.status;
}

// ---------- Quem está pedindo (login Google do sistema) ----------
async function quem(idToken) {
  if (!idToken) throw [401, 'sem login'];
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken }) });
  const us = (await r.json()).users?.[0], email = us?.email?.toLowerCase() || (us?.localId ? 'anon_' + us.localId : ''); // balcão que entrou pelo link, sem Gmail
  if (!email) throw [401, 'login inválido'];
  const d = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/acessos/${encodeURIComponent(email)}`, { headers: { Authorization: 'Bearer ' + idToken } });
  if (!d.ok) throw [403, 'sem acesso a nenhuma barbearia'];
  const f = (await d.json()).fields || {}, v = k => f[k]?.stringValue ?? null;
  return { email, bid: v('bid'), papel: v('papel'), barbeiroId: v('barbeiroId'), nome: v('nome') || email };
}
const hash = async s => b64u.enc(await crypto.subtle.digest('SHA-256', txt(s))).slice(0, 22);
async function aparelhos(env, bid) {
  const out = []; let cursor;
  do { const l = await env.AVISOS.list({ prefix: `s:${bid}:`, cursor }); l.keys.forEach(k => k.metadata && out.push({ chave: k.name, ...k.metadata })); cursor = l.list_complete ? null : l.cursor; } while (cursor);
  return out;
}
// Whisper inventa frases de legenda quando só tem barulho: isso não é fala do cliente
const OUVIR_DIA = 200;
const limpaFala = t => { t = String(t || '').replace(/\s+/g, ' ').trim(); return !/[a-zà-ú0-9]/i.test(t) || /amara\.org|legendas? (pela|por|e )|legendado por|inscreva-se no canal|obrigad[oa] por assistir/i.test(t) || /[\u0400-\u04FF\u0590-\u06FF\u3040-\u30FF\u4E00-\u9FFF]/.test(t) ? '' : t.slice(0, 1500); };
// ---------- Painel da HR Smart: avisos de pedido de cliente ----------
const FS = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;
async function emailDe(idToken) {
  if (!idToken) throw [401, 'sem login'];
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${API_KEY}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken }) });
  const email = (await r.json()).users?.[0]?.email?.toLowerCase(); if (!email) throw [401, 'login inválido']; return email;
}
async function adminHR(idToken) {   // só quem está em hrsm/config.admins (as regras do Firestore só deixam o admin ler)
  const email = await emailDe(idToken);
  const d = await fetch(`${FS}/hrsm/config`, { headers: { Authorization: 'Bearer ' + idToken } });
  if (!d.ok) throw [403, 'não é da HR Smart'];
  const ads = ((await d.json()).fields?.admins?.arrayValue?.values || []).map(v => String(v.stringValue || '').toLowerCase());
  if (!ads.includes(email)) throw [403, 'não é da HR Smart'];
  return email;
}
async function aparelhosHR(env) { const out = []; let cursor; do { const l = await env.AVISOS.list({ prefix: 'hr:', cursor }); l.keys.forEach(k => k.metadata && out.push({ chave: k.name, ...k.metadata })); cursor = l.list_complete ? null : l.cursor; } while (cursor); return out; }
async function mandarPara(env, lista, dados) {
  let ok = 0;
  await Promise.all(lista.map(async a => {
    try { const st = await enviar(a.sub, dados, env); if (st === 404 || st === 410) await env.AVISOS.delete(a.chave); else if (st < 300) ok++; } catch (e) { console.log('push', e); }
  }));
  return ok;
}

// Todo dia de manhã (gatilho cron "0 12 * * *" = 9h na Bahia): avisa a dona que há mensagens de manutenção prontas. Nada é mandado para as clientes.
async function avisosManutencao(env, agora = Date.now()) {
  const dia = new Date(agora - 3 * 3600e3).toISOString().slice(0, 10); let cursor;
  do {
    const l = await env.AVISOS.list({ prefix: 'ud:', cursor });
    for (const k of l.keys) try {
      const bid = k.name.slice(3), n = (JSON.parse(await env.AVISOS.get(k.name) || '{}'))[dia], marca = `udm:${bid}:${dia}`; if (!n || await env.AVISOS.get(marca)) continue;
      await env.AVISOS.put(marca, '1', { expirationTtl: 2 * 86400 });
      await mandarPara(env, (await aparelhos(env, bid)).filter(a => a.papel === 'dono'), { titulo: n === 1 ? 'Uma cliente na hora da manutenção' : `${n} clientes na hora da manutenção`, texto: 'As mensagens já estão prontas. Toque para conferir e enviar.', tag: 'manut-' + dia, url: './#atendente' });
    } catch (e) { console.log('manutencao', e); }
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor);
}

export default {
  async scheduled(ev, env, ctx) { ctx.waitUntil(avisosManutencao(env, ev.scheduledTime)); },
  async fetch(req, env) {
    const org = req.headers.get('Origin') || '', livre = new URL(req.url).pathname === '/hr/pedido', cors = { 'Access-Control-Allow-Origin': livre ? '*' : ORIGENS.includes(org) ? org : ORIGENS[0], 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'content-type', 'Vary': 'Origin' };
    const res = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...cors, 'content-type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const rota = new URL(req.url).pathname;
    try {
      if (rota === '/chave') return res({ chave: VAPID.pub });
      if (req.method !== 'POST') return res({ ok: true, servico: 'HR Smart · avisos' });
      const b = await req.json();
      // O sistema avisa que mandou um pedido: o worker lê o pedido no Firestore (com o login do dono, ou sem login no Pedido Certo) e avisa o painel
      if (rota === '/hr/pedido') {
        const id = String(b.id || ''); if (!/^p[a-z0-9]{8,30}$/.test(id)) return res({ erro: 'id' }, 400);
        if (await env.AVISOS.get('hp:' + id)) return res({ ok: true, repetido: true });
        const d = await fetch(`${FS}/hrsm_pedidos/${id}`, { headers: b.idToken ? { Authorization: 'Bearer ' + b.idToken } : {} });
        if (!d.ok) return res({ erro: 'pedido não encontrado' }, 404);
        const f = (await d.json()).fields || {}, v = k => f[k]?.stringValue || '';
        if (v('status') !== 'novo' || Date.now() - Date.parse(v('em')) > 15 * 60000) return res({ ok: true, velho: true });
        await env.AVISOS.put('hp:' + id, '1', { expirationTtl: 7 * 86400 });
        const TIPO = { desligar: 'Quer poder desligar', funcao: 'Quer uma função nova', naoGostou: 'Não gostou', outro: 'Pedido' };
        const n = await mandarPara(env, await aparelhosHR(env), { titulo: `🔔 ${v('loja') || 'Cliente'} · ${TIPO[v('tipo')] || 'Pedido'}`, texto: v('texto').slice(0, 200), tag: 'ped-' + id, url: './' });
        return res({ ok: true, enviados: n });
      }
      if (rota === '/hr/inscrever' || rota === '/hr/teste') {
        const email = await adminHR(b.idToken);
        if (rota === '/hr/teste') { const n = await mandarPara(env, (await aparelhosHR(env)).filter(a => a.email === email), { titulo: '🔔 Avisos do painel ligados', texto: 'Pedido de cliente vai chegar assim, mesmo com o painel fechado.', tag: 'hr-teste', url: './' }); return res({ ok: true, enviados: n }); }
        const s = b.sub; if (!s?.endpoint || !s.keys?.p256dh || !s.keys?.auth) return res({ erro: 'inscrição inválida' }, 400);
        await env.AVISOS.put(`hr:${await hash(s.endpoint)}`, '1', { metadata: { sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, email } });
        return res({ ok: true });
      }
      // Estúdio de unhas: a página da cliente avisa que marcou. Sem login, por isso o worker confere o pedido no Firestore e o texto é montado aqui.
      // O painel respondeu um pedido: avisa o celular do dono, mesmo com o app fechado (só a HR Smart chama; o texto vem do banco)
      if (rota === '/hr/resposta') {
        await adminHR(b.idToken); const id = String(b.id || ''); if (!/^p[a-z0-9]{8,30}$/.test(id)) return res({ erro: 'id' }, 400);
        const d = await fetch(`${FS}/hrsm_pedidos/${id}`, { headers: { Authorization: 'Bearer ' + b.idToken } }); if (!d.ok) return res({ erro: 'pedido não encontrado' }, 404);
        const f = (await d.json()).fields || {}, v = k => f[k]?.stringValue || ''; if (v('status') !== 'resolvido' || !v('bid')) return res({ erro: 'ainda não foi resolvido' }, 409);
        const n = await mandarPara(env, (await aparelhos(env, v('bid'))).filter(a => a.papel === 'dono'), { titulo: v('respostaTitulo') || 'Atendemos seu pedido', texto: v('resposta').slice(0, 200), tag: 'ped-' + id, url: './' });
        return res({ ok: true, enviados: n });
      }
      if (rota === '/unhas/novo') {
        const bid = String(b.bid || ''), id = String(b.id || ''), tipo = String(b.tipo || ''); if (!/^[a-z0-9-]{2,40}$/.test(bid) || !/^[0-9a-f]{32}$/.test(id) || !['novo', 'paguei', 'cancelar', 'remarcar'].includes(tipo)) return res({ erro: 'pedido' }, 400);
        const marca = `un:${bid}:${id}:${tipo}`; if (await env.AVISOS.get(marca)) return res({ ok: true, repetido: true });
        const d = await fetch(`${FS}/estudios/${bid}/acompanhar/${id}`); if (!d.ok) return res({ erro: 'pedido não encontrado' }, 404);
        const f = (await d.json()).fields || {}, v = k => f[k]?.stringValue || ''; if (tipo === 'novo' ? v('status') !== 'pendente' : v('pedido') !== tipo) return res({ erro: 'pedido' }, 409);
        await env.AVISOS.put(marca, '1', { expirationTtl: 7 * 86400 });
        const n = await mandarPara(env, (await aparelhos(env, bid)).filter(a => a.papel === 'dono'), { titulo: { novo: 'Pedido de horário novo', paguei: 'Cliente avisou que pagou o sinal', cancelar: 'Cliente pediu para cancelar', remarcar: 'Cliente pediu para remarcar' }[tipo], texto: `${v('nome').slice(0, 30)}, ${v('data').split('-').reverse().slice(0, 2).join('/')} às ${v('hora')}`, tag: marca.slice(0, 80), url: './' });
        return res({ ok: true, enviados: n });
      }
      const eu = await quem(b.idToken);
      if (rota === '/ouvir') {
        if (!eu.bid) return res({ erro: 'sem acesso' }, 403);
        if (!env.AI) return res({ erro: 'transcrição desligada no servidor' }, 503);
        const a = String(b.audio || ''); if (a.length < 100 || a.length > 5.6e6 || !/^[A-Za-z0-9+/]+=*$/.test(a.slice(0, 200))) return res({ erro: 'áudio inválido' }, 400);
        const dia = `ov:${eu.bid}:${new Date().toISOString().slice(0, 10)}`, n = +(await env.AVISOS.get(dia)) || 0;
        if (n >= OUVIR_DIA) return res({ erro: 'limite de áudios do dia' }, 429);
        await env.AVISOS.put(dia, String(n + 1), { expirationTtl: 2 * 86400 });
        const r = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: a, language: 'pt', task: 'transcribe', vad_filter: true });
        return res({ ok: true, texto: limpaFala(r?.text) });
      }
      if (rota === '/inscrever') {
        const s = b.sub; if (!s?.endpoint || !s.keys?.p256dh || !s.keys?.auth) return res({ erro: 'inscrição inválida' }, 400);
        const meta = { sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, email: eu.email, barbeiroId: eu.barbeiroId, papel: eu.papel, aparelho: String(b.aparelho || '').slice(0, 40) };
        await env.AVISOS.put(`s:${eu.bid}:${eu.email}:${await hash(s.endpoint)}`, '1', { metadata: meta });
        return res({ ok: true });
      }
      // Estúdio de unhas: em que dias há cliente na hora da manutenção (só dia e quantidade, sem nome). O aviso sai de manhã, no scheduled.
      if (rota === '/unhas/dias') {
        if (eu.papel !== 'dono') return res({ erro: 'só a dona' }, 403);
        const d = Object.fromEntries(Object.entries(b.dias || {}).filter(([k, v]) => /^20\d{2}-\d{2}-\d{2}$/.test(k) && v > 0).slice(0, 70).map(([k, v]) => [k, Math.min(99, Math.round(+v))]));
        await env.AVISOS.put('ud:' + eu.bid, JSON.stringify(d), { expirationTtl: 70 * 86400 }); return res({ ok: true });
      }
      if (rota === '/sair') { await env.AVISOS.delete(`s:${eu.bid}:${eu.email}:${await hash(String(b.endpoint || ''))}`); return res({ ok: true }); }
      if (rota === '/teste') {
        const meus = (await aparelhos(env, eu.bid)).filter(a => a.email === eu.email);
        const n = await mandarPara(env, meus, { titulo: `✂️ Tudo certo, ${eu.nome.split(' ')[0]}!`, texto: 'Os avisos de cliente novo vão chegar assim, mesmo com o app fechado.', tag: 'teste', url: './' });
        return res({ ok: true, enviados: n, aparelhos: meus.length });
      }
      if (rota === '/avisar') {
        const { para, titulo, texto, tag, url } = b; if (!titulo || !tag) return res({ erro: 'faltou título' }, 400);
        const marca = `t:${eu.bid}:${String(tag).slice(0, 80)}`;
        if (await env.AVISOS.get(marca)) return res({ ok: true, repetido: true }); // outro aparelho já avisou
        await env.AVISOS.put(marca, '1', { expirationTtl: 3 * 86400 });
        const alvos = (await aparelhos(env, eu.bid)).filter(a => para === 'donos' ? a.papel === 'dono' : para === 'barbeiros' ? !!a.barbeiroId : a.barbeiroId === para);
        const n = await mandarPara(env, alvos, { titulo: String(titulo).slice(0, 80), texto: String(texto || '').slice(0, 240), tag: String(tag).slice(0, 80), url: url || './' });
        return res({ ok: true, enviados: n });
      }
      return res({ erro: 'rota' }, 404);
    } catch (e) {
      if (Array.isArray(e)) return res({ erro: e[1] }, e[0]);
      console.log(e); return res({ erro: String(e?.message || e) }, 500);
    }
  },
};
