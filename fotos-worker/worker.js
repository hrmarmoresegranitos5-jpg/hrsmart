// Nuvem de fotos da HR Smart (Cloudflare Worker + R2). A foto chega inteira, sem recompressão, e só é confirmada depois de conferida.
// PUT/GET/DELETE /f/{sistema}/{bid}/{id}/{o|m}   particular: só quem entra naquela empresa (o = original, m = tela)
// POST/DELETE    /pub/{sistema}/{bid}/{id}       copia a versão de tela para o site público, ou tira
// GET            /v/{sistema}/{bid}/{id}.jpg     aberta: só o que foi publicado
// GET            /uso/{sistema}/{bid}            espaço usado
// Ligações: FOTOS (bucket R2). Variáveis: PROJETO (hr-smart-barbearia), LIMITE_GB (10), ORIGENS (lista separada por vírgula).
const PASTA = { atelie: 'atelies' }, MAX = 40 * 1024 * 1024, TIPOS = /^image\/(jpeg|png|webp|heic|heif)$/;
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), txt = b => JSON.parse(new TextDecoder().decode(b));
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
async function uso(pre, env, novo) {
  const v = usos.get(pre); if (!novo && v && v.ate > Date.now()) return v;
  let b = 0, n = 0, cursor; do { const l = await env.FOTOS.list({ prefix: pre, cursor }); l.objects.forEach(o => { b += o.size; if (o.key.endsWith('/o')) n++; }); cursor = l.truncated ? l.cursor : null; } while (cursor);
  const r = { b, n, ate: Date.now() + 6e5 }; usos.set(pre, r); return r;
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), or = req.headers.get('origin') || '', cors = { 'access-control-allow-origin': (env.ORIGENS || '').split(',').includes(or) ? or : 'null', vary: 'origin', 'access-control-allow-methods': 'GET,PUT,POST,DELETE', 'access-control-allow-headers': 'authorization,content-type,x-sha256', 'access-control-max-age': '86400' };
    const diz = (c, d) => new Response(JSON.stringify(d), { status: c, headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const a = u.pathname.match(/^\/v\/([a-z]+)\/([a-z0-9-]{2,60})\/([a-f0-9]{24})\.jpg$/);
    if (a && req.method === 'GET') { const o = await env.FOTOS.get(`pub/${a[1]}/${a[2]}/${a[3]}`); return o ? new Response(o.body, { headers: { 'content-type': o.httpMetadata?.contentType || 'image/jpeg', 'cache-control': 'public, max-age=3600', 'access-control-allow-origin': '*', 'x-content-type-options': 'nosniff' } }) : diz(404, { erro: 'nao-achei' }); }
    const m = u.pathname.match(/^\/(f|pub|uso)\/([a-z]+)\/([a-z0-9-]{2,60})(?:\/([a-f0-9]{24}))?(?:\/([om]))?$/); if (!m || !PASTA[m[2]]) return diz(404, { erro: 'nao-achei' });
    const [, rota, sis, bid, id, v] = m, eu = await login(req, env); if (!eu) return diz(401, { erro: 'entre' }); if (!await membro(eu, sis, bid, env)) return diz(403, { erro: 'sem-acesso' });
    const pre = `f/${sis}/${bid}/`, lim = (+env.LIMITE_GB || 10) * 1024 ** 3;
    try {
      if (rota === 'uso' && req.method === 'GET') { const x = await uso(pre, env, u.searchParams.has('novo')); return diz(200, { usado: x.b, fotos: x.n, limite: lim }); }
      if (!id) return diz(404, { erro: 'nao-achei' });
      if (rota === 'pub') { const ch = `pub/${sis}/${bid}/${id}`; if (req.method === 'DELETE') { await env.FOTOS.delete(ch); return diz(200, { ok: true }); } if (req.method !== 'POST') return diz(405, {}); const o = await env.FOTOS.get(pre + id + '/m'); if (!o) return diz(404, { erro: 'nao-achei' }); await env.FOTOS.put(ch, await o.arrayBuffer(), { httpMetadata: { contentType: 'image/jpeg' } }); return diz(200, { ok: true, url: `${u.origin}/v/${sis}/${bid}/${id}.jpg` }); }
      if (req.method === 'DELETE') { await env.FOTOS.delete([pre + id + '/o', pre + id + '/m', `pub/${sis}/${bid}/${id}`]); usos.delete(pre); return diz(200, { ok: true }); }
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
