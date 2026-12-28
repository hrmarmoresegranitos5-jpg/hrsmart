// Nuvem de fotos da HR Smart (Cloudflare Worker + R2). A foto chega inteira, sem recompressão, e só é confirmada depois de conferida.
// PUT/GET/DELETE /f/{sistema}/{bid}/{id}/{o|m}   particular: só quem entra naquela empresa (o = original, m = tela)
// POST/DELETE    /pub/{sistema}/{bid}/{id}       copia a versão de tela para o site público, ou tira
// GET            /v/{sistema}/{bid}/{id}.jpg     aberta: só o que foi publicado
// GET            /uso/{sistema}/{bid}            espaço usado
// GET/POST/DELETE /plano/{sistema}/{bid}     espaço contratado: ver, assinar (devolve o endereço da página do Mercado Pago) e cancelar
// POST           /mp                             aviso do Mercado Pago (assinado). Nunca confia no aviso: pergunta ao Mercado Pago como está a assinatura
// POST           /confere/{sistema}/{bid}        pergunta ao R2, foto por foto, se a original e a versão de tela estão lá e com que tamanho
// POST/DELETE    /lixo/{sistema}/{bid}/{id}      marca a foto como apagada (some do site e dos álbuns; o arquivo fica 30 dias), ou desfaz
// GET/POST/DELETE /album/{sistema}/{bid}[/{código}]  álbuns por link: listar, criar, tirar do ar
// GET            /a/{sistema}/{bid}/{código}[/{id}.jpg]  aberta: o álbum e só as fotos dele, enquanto valer
// GET            /espaco                         só a HR Smart: quanto cada cliente usa
// O cartão é digitado na página do Mercado Pago. Número, validade e código nunca passam por aqui nem pelo aplicativo.
// Segredos: MP_TOKEN (Access Token da conta que recebe) e MP_SEGREDO (assinatura secreta dos avisos). Sem eles, o plano pago fica desligado.
// Ligações: FOTOS (bucket R2). Variáveis: PROJETO (hr-smart-barbearia), ORIGENS (lista separada por vírgula).
const PASTA = { atelie: 'atelies' }, MAX = 40 * 1024 * 1024, TIPOS = /^image\/(jpeg|png|webp|heic|heif)$/;
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), txt = b => JSON.parse(new TextDecoder().decode(b));
const PLANOS = { 50: 4, 100: 8, 200: 17 }, GRATIS = 10, VOLTA = { atelie: 'https://hrsmart.app.br/atelie/index.html?plano=1' }; // GB: reais por mês
let chaves = null, ate = 0; const membros = new Map(), usos = new Map();

async function login(req, env) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), p = t.split('.'); if (p.length !== 3) return null;
  try {
    const h = txt(b64(p[0])), c = txt(b64(p[1])), ag = Date.now() / 1000;
    if (h.alg !== 'RS256' || c.aud !== env.PROJETO || c.iss !== 'https://securetoken.google.com/' + env.PROJETO || !(c.exp > ag) || !(c.iat < ag + 300) || !c.sub || !c.email) return null;
    if (!chaves || Date.now() > ate || !chaves.some(k => k.kid === h.kid)) { chaves = (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys; ate = Date.now() + 36e5; }
    const k = chaves.find(x => x.kid === h.kid); if (!k) return null;
    const pk = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pk, b64(p[2]), new TextEncoder().encode(p[0] + '.' + p[1])) ? { t, uid: c.sub } : null;
  } catch { return null; }
}
// Quem decide se a pessoa é daquela empresa são as regras do Firestore: lê o documento da empresa com o login dela
async function membro(u, sis, bid, env) {
  const k = `${u.uid}/${sis}/${bid}`, v = membros.get(k); if (v > Date.now()) return true;
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${env.PROJETO}/databases/(default)/documents/${PASTA[sis]}/${bid}?mask.fieldPaths=nome`, { headers: { authorization: 'Bearer ' + u.t } });
  if (!r.ok) return false; if (membros.size > 500) membros.clear(); membros.set(k, Date.now() + 5 * 6e4); return true;
}
// ---- álbuns por link: guardam só a lista de fotos e a marca; quem abre vê a versão de tela, nunca a original ----
const lota = async (l, n, f) => { const r = []; for (let i = 0; i < l.length; i += n) r.push(...await Promise.all(l.slice(i, i + n).map(f))); return r; };
const leJ = async (env, k) => { const o = await env.FOTOS.get(k); return o ? JSON.parse(new TextDecoder().decode(await o.arrayBuffer())) : null; }, todos = async (env, prefix) => { const r = []; let cursor; do { const l = await env.FOTOS.list({ prefix, cursor }); r.push(...l.objects); cursor = l.truncated ? l.cursor : null; } while (cursor); return r; };
const venceu = a => !!a.ate && Date.now() > a.ate, corta = (x, n) => String(x || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
function novoAlbum(c) {
  const ids = [...new Set(Array.isArray(c.ids) ? c.ids : [])].filter(i => /^[a-f0-9]{24}$/.test(i)).slice(0, 80), m = c.marca || {}, dias = [7, 30, 90, 0].includes(c.dias) ? c.dias : 30; if (!ids.length || c.autorizado !== true) return null;
  return { nome: corta(c.nome, 60) || 'Álbum', ids, em: Date.now(), ate: dias ? Date.now() + dias * 864e5 : 0, marca: { nome: corta(m.nome, 60), sub: corta(m.sub, 60), whatsapp: String(m.whatsapp || '').replace(/\D/g, '').slice(0, 13), instagram: corta(m.instagram, 40).replace(/[^\w.]/g, ''), cor: /^#[0-9a-f]{6}$/i.test(m.cor || '') ? m.cor : '', amb: /^#[0-9a-f]{6}$/i.test(m.amb || '') ? m.amb : '', logo: /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(m.logo || '') && m.logo.length < 420000 ? m.logo : '' } };
}
async function abreAlbum(env, sis, bid, cod, id) {
  const H = { 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex' }, nao = (c, erro) => new Response(JSON.stringify({ erro }), { status: c, headers: { ...H, 'content-type': 'application/json', 'cache-control': 'no-store' } }), a = await leJ(env, `alb/${sis}/${bid}/${cod}`);
  if (!a) return nao(404, 'nao-achei'); if (venceu(a)) return nao(410, 'venceu'); const some = async i => !!await env.FOTOS.head(`lixo/${sis}/${bid}/${i}`);
  if (id) { if (!a.ids.includes(id) || await some(id)) return nao(404, 'nao-achei'); const o = await env.FOTOS.get(`f/${sis}/${bid}/${id}/m`); return o ? new Response(o.body, { headers: { ...H, 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=600' } }) : nao(404, 'nao-achei'); }
  const l = await lota(a.ids, 20, async i => await some(i) || !await env.FOTOS.head(`f/${sis}/${bid}/${i}/m`) ? '' : i); return new Response(JSON.stringify({ nome: a.nome, marca: a.marca, ate: a.ate, fotos: l.filter(Boolean) }), { headers: { ...H, 'content-type': 'application/json', 'cache-control': 'no-store' } });
}
// Medidor da HR Smart: quem decide se é a HR Smart são as regras do Firestore (só o administrador lê /hrsm/config)
let esp = null;
async function espaco(u, env) {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${env.PROJETO}/databases/(default)/documents/hrsm/config?mask.fieldPaths=diasAviso`, { headers: { authorization: 'Bearer ' + u.t } }); if (!r.ok) return null; if (esp?.ate > Date.now()) return esp.d;
  const L = {}; let total = 0; for (const o of await todos(env, '')) { total += o.size; const m = o.key.match(/^f\/([a-z]+)\/([a-z0-9-]+)\/[a-f0-9]{24}\/([om])$/); if (m) { const x = L[`${m[1]}/${m[2]}`] ||= { b: 0, n: 0 }; x.b += o.size; if (m[3] === 'o') x.n++; } }
  esp = { ate: Date.now() + 3e5, d: { total, gratis: GRATIS * 1024 ** 3, lojas: L } }; return esp.d;
}
async function uso(pre, env, novo) {
  const v = usos.get(pre); if (!novo && v && v.ate > Date.now()) return v;
  let b = 0, n = 0, cursor; do { const l = await env.FOTOS.list({ prefix: pre, cursor }); l.objects.forEach(o => { b += o.size; if (o.key.endsWith('/o')) n++; }); cursor = l.truncated ? l.cursor : null; } while (cursor);
  const r = { b, n, ate: Date.now() + 6e5 }; usos.set(pre, r); return r;
}

// ---- plano pago ----
const mp = async (env, m, cam, corpo, idem) => { const r = await fetch('https://api.mercadopago.com' + cam, { method: m, headers: { authorization: 'Bearer ' + env.MP_TOKEN, 'content-type': 'application/json', ...(idem ? { 'x-idempotency-key': idem } : {}) }, ...(corpo ? { body: JSON.stringify(corpo) } : {}) }), d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('mp ' + r.status), { mp: r.status }); return d; };
const lePlano = async (env, k) => { const o = await env.FOTOS.get('plano/' + k); return o ? JSON.parse(new TextDecoder().decode(await o.arrayBuffer())) : { atual: null, novo: null }; }, poePlano = (env, k, p) => env.FOTOS.put('plano/' + k, JSON.stringify(p), { httpMetadata: { contentType: 'application/json' } });
const limiteDe = p => (p.atual ? Math.max(GRATIS, p.atual.gb) : GRATIS);
// A verdade é o Mercado Pago: valor, referência e situação são conferidos lá antes de mudar o espaço
async function confere(env, k) {
  const p = await lePlano(env, k); if (!env.MP_TOKEN || (!p.atual && !p.novo)) return p; const era = JSON.stringify(p);
  const ve = async x => { const a = await mp(env, 'GET', '/preapproval/' + x.id); return a.external_reference === k + '/' + x.gb && +a.auto_recurring?.transaction_amount === PLANOS[x.gb] && a.auto_recurring?.currency_id === 'BRL' ? { sit: a.status, prox: a.next_payment_date || '' } : { sit: 'cancelled', prox: '' }; };
  if (p.atual) { const v = await ve(p.atual); if (v.sit === 'authorized') p.atual.prox = v.prox; else p.atual = null; }
  if (p.novo) { const v = await ve(p.novo); if (v.sit === 'authorized') { const velho = p.atual; p.atual = { id: p.novo.id, gb: p.novo.gb, prox: v.prox }; p.novo = null; await poePlano(env, k, p); if (velho) await mp(env, 'PUT', '/preapproval/' + velho.id, { status: 'cancelled' }); } else if (v.sit === 'cancelled') p.novo = null; }
  if (JSON.stringify(p) !== era) await poePlano(env, k, p); return p;
}
const mostra = (p, env) => ({ gb: limiteDe(p), valor: p.atual ? PLANOS[p.atual.gb] : 0, prox: p.atual?.prox || '', esperando: p.novo?.gb || 0, ligado: !!env.MP_TOKEN, planos: PLANOS });
async function avisoMP(req, env, u) {
  const par = Object.fromEntries((req.headers.get('x-signature') || '').split(',').map(x => x.trim().split('='))), id = (u.searchParams.get('data.id') || '').toLowerCase(); if (!env.MP_SEGREDO || !par.ts || !par.v1 || !/^[a-z0-9]{8,60}$/.test(id)) return 401;
  const ch = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.MP_SEGREDO), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']), v = /^[a-f0-9]{64}$/.test(par.v1) && await crypto.subtle.verify('HMAC', ch, Uint8Array.from(par.v1.match(/../g), h => parseInt(h, 16)), new TextEncoder().encode(`id:${id};request-id:${req.headers.get('x-request-id') || ''};ts:${par.ts};`)); if (!v) return 401;
  if (u.searchParams.get('type') !== 'subscription_preapproval') return 200; const a = await mp(env, 'GET', '/preapproval/' + id), m = String(a.external_reference || '').match(/^([a-z]+\/[a-z0-9-]{2,60})\/(50|100|200)$/); if (m && PASTA[m[1].split('/')[0]]) await confere(env, m[1]); return 200;
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), or = req.headers.get('origin') || '', cors = { 'access-control-allow-origin': (env.ORIGENS || '').split(',').includes(or) ? or : 'null', vary: 'origin', 'access-control-allow-methods': 'GET,PUT,POST,DELETE', 'access-control-allow-headers': 'authorization,content-type,x-sha256', 'access-control-max-age': '86400' };
    const diz = (c, d) => new Response(JSON.stringify(d), { status: c, headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const a = u.pathname.match(/^\/v\/([a-z]+)\/([a-z0-9-]{2,60})\/([a-f0-9]{24})\.jpg$/);
    if (a && req.method === 'GET') { const o = await env.FOTOS.get(`pub/${a[1]}/${a[2]}/${a[3]}`); return o ? new Response(o.body, { headers: { 'content-type': o.httpMetadata?.contentType || 'image/jpeg', 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff' } }) : diz(404, { erro: 'nao-achei' }); }
    const al = u.pathname.match(/^\/a\/([a-z]+)\/([a-z0-9-]{2,60})\/([a-f0-9]{24})(?:\/([a-f0-9]{24})\.jpg)?$/); if (al && PASTA[al[1]] && req.method === 'GET') { try { return await abreAlbum(env, ...al.slice(1)); } catch (e) { console.error(e.message); return diz(500, { erro: 'tente-de-novo' }); } }
    if (u.pathname === '/espaco' && req.method === 'GET') { const eu = await login(req, env); if (!eu) return diz(401, { erro: 'entre' }); try { const d = await espaco(eu, env); return d ? diz(200, d) : diz(403, { erro: 'sem-acesso' }); } catch (e) { console.error(e.message); return diz(500, { erro: 'tente-de-novo' }); } }
    if (u.pathname === '/mp' && req.method === 'POST') { try { return diz(await avisoMP(req, env, u), {}); } catch (e) { console.error(e.message); return diz(500, {}); } } // 500: o Mercado Pago manda de novo
    const m = u.pathname.match(/^\/(f|pub|uso|plano|confere|lixo|album)\/([a-z]+)\/([a-z0-9-]{2,60})(?:\/([a-f0-9]{24}))?(?:\/([om]))?$/); if (!m || !PASTA[m[2]]) return diz(404, { erro: 'nao-achei' });
    const [, rota, sis, bid, id, v] = m, eu = await login(req, env); if (!eu) return diz(401, { erro: 'entre' }); if (!await membro(eu, sis, bid, env)) return diz(403, { erro: 'sem-acesso' });
    const pre = `f/${sis}/${bid}/`, kp = `${sis}/${bid}`;
    try {
      if (rota === 'plano') {
        if (req.method === 'GET') return diz(200, mostra(await confere(env, kp), env)); if (!env.MP_TOKEN) return diz(503, { erro: 'desligado' });
        const p = await confere(env, kp);
        if (req.method === 'POST') { const c = await req.json().catch(() => ({})), gb = +c.gb; if (!PLANOS[gb] || c.aceito !== true || !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(c.email || '')) return diz(400, { erro: 'dados' }); if (p.atual?.gb === gb) return diz(409, { erro: 'ja-tem' }); if (p.novo?.gb === gb && p.novo.email === c.email) return diz(200, { url: p.novo.url });
          if (p.novo) { await mp(env, 'PUT', '/preapproval/' + p.novo.id, { status: 'cancelled' }); p.novo = null; }
          const a = await mp(env, 'POST', '/preapproval', { reason: `Espaço de fotos ${gb} GB (HR Smart)`, external_reference: `${kp}/${gb}`, payer_email: c.email, back_url: VOLTA[sis], status: 'pending', auto_recurring: { frequency: 1, frequency_type: 'months', transaction_amount: PLANOS[gb], currency_id: 'BRL' } }, crypto.randomUUID());
          if (!/^https:\/\/www\.mercadopago\.com\.br\//.test(a.init_point || '')) throw new Error('endereco'); p.novo = { id: a.id, gb, url: a.init_point, email: c.email, em: new Date().toISOString(), aceite: true }; await poePlano(env, kp, p); return diz(200, { url: a.init_point }); }
        if (req.method === 'DELETE') { for (const q of ['novo', 'atual']) if (p[q]) { await mp(env, 'PUT', '/preapproval/' + p[q].id, { status: 'cancelled' }); p[q] = null; } await poePlano(env, kp, p); return diz(200, mostra(p, env)); }
        return diz(405, {});
      }
      if (rota === 'confere' && req.method === 'POST') { const c = await req.json().catch(() => ({})), ids = (Array.isArray(c.ids) ? c.ids : []).filter(i => /^[a-f0-9]{24}$/.test(i)).slice(0, 100), l = await lota(ids, 20, async i => { const [o, t] = await Promise.all([env.FOTOS.head(`${pre}${i}/o`), env.FOTOS.head(`${pre}${i}/m`)]); return [i, o && t ? o.size : 0]; }); return diz(200, { fotos: Object.fromEntries(l) }); }
      if (rota === 'album') { const ka = `alb/${kp}/`;
        if (req.method === 'GET' && !id) { const l = (await todos(env, ka)).slice(0, 200), r = await lota(l, 20, async o => { const x = await leJ(env, o.key); return x && { cod: o.key.slice(ka.length), nome: x.nome, n: x.ids.length, capa: x.ids[0], em: x.em, ate: x.ate, venceu: venceu(x) }; }); return diz(200, { albuns: r.filter(Boolean).sort((a, b) => b.em - a.em) }); }
        if (req.method === 'POST' && !id) { if (+req.headers.get('content-length') > 6e5) return diz(413, { erro: 'grande' }); const x = novoAlbum(await req.json().catch(() => ({}))); if (!x) return diz(400, { erro: 'dados' }); if ((await todos(env, ka)).length >= 200) return diz(409, { erro: 'muitos' }); const cod = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); await env.FOTOS.put(ka + cod, JSON.stringify(x), { httpMetadata: { contentType: 'application/json' } }); return diz(200, { cod, ate: x.ate }); }
        if (req.method === 'DELETE' && id) { await env.FOTOS.delete(ka + id); return diz(200, { ok: true }); } return diz(405, {}); }
      const lim = env.LIMITE_TESTE ? +env.LIMITE_TESTE : limiteDe(await lePlano(env, kp)) * 1024 ** 3;
      if (rota === 'uso' && req.method === 'GET') { const x = await uso(pre, env, u.searchParams.has('novo')); return diz(200, { usado: x.b, fotos: x.n, limite: lim }); }
      if (!id) return diz(404, { erro: 'nao-achei' });
      if (rota === 'lixo') { const ch = `lixo/${kp}/${id}`; if (req.method === 'POST') { await env.FOTOS.put(ch, String(Date.now())); await env.FOTOS.delete(`pub/${kp}/${id}`); return diz(200, { ok: true }); } if (req.method === 'DELETE') { await env.FOTOS.delete(ch); return diz(200, { ok: true }); } return diz(405, {}); }
      if (rota === 'confere' || rota === 'uso') return diz(405, {});
      if (rota === 'pub') { const ch = `pub/${sis}/${bid}/${id}`; if (req.method === 'DELETE') { await env.FOTOS.delete(ch); return diz(200, { ok: true }); } if (req.method !== 'POST') return diz(405, {}); const o = await env.FOTOS.get(pre + id + '/m'); if (!o) return diz(404, { erro: 'nao-achei' }); await env.FOTOS.put(ch, await o.arrayBuffer(), { httpMetadata: { contentType: 'image/jpeg' } }); return diz(200, { ok: true, url: `${u.origin}/v/${sis}/${bid}/${id}.jpg` }); }
      if (req.method === 'DELETE') { await env.FOTOS.delete([pre + id + '/o', pre + id + '/m', `pub/${sis}/${bid}/${id}`, `lixo/${kp}/${id}`]); usos.delete(pre); return diz(200, { ok: true }); }
      if (!v) return diz(404, { erro: 'nao-achei' }); const ch = `${pre}${id}/${v}`;
      if (req.method === 'GET') { const o = await env.FOTOS.get(ch); return o ? new Response(o.body, { headers: { ...cors, 'content-type': o.httpMetadata?.contentType || 'image/jpeg', 'content-length': o.size, 'cache-control': 'private, max-age=604800', 'x-content-type-options': 'nosniff' } }) : diz(404, { erro: 'nao-achei' }); }
      if (req.method === 'PUT') {
        const tipo = (req.headers.get('content-type') || '').split(';')[0], tam = +req.headers.get('content-length'), sha = req.headers.get('x-sha256') || '';
        if (!TIPOS.test(tipo)) return diz(415, { erro: 'tipo' }); if (!/^[a-f0-9]{64}$/.test(sha)) return diz(400, { erro: 'sem-conferencia' }); if (tam > MAX) return diz(413, { erro: 'grande' });
        const x = await uso(pre, env); if (x.b + (tam || 0) > lim) return diz(507, { erro: 'cheio' });
        const corpo = await req.arrayBuffer(); if (corpo.byteLength > MAX) return diz(413, { erro: 'grande' });
        // o R2 confere a soma: se um pedaço se perdeu no caminho, ele recusa e o celular manda de novo
        const o = await env.FOTOS.put(ch, corpo, { httpMetadata: { contentType: tipo }, sha256: sha }); x.b += o.size; if (v === 'o') x.n++; return diz(200, { ok: true, tam: o.size, sha });
      }
      return diz(405, {});
    } catch (e) { console.error(e.message); return diz(/checksum|sha|digest/i.test(e.message) ? 422 : 500, { erro: 'tente-de-novo' }); }
  }
};
