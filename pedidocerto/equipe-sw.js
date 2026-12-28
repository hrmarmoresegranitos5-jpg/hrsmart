/* Aparelho da EQUIPE nas lojas da internet: abre mesmo sem conexão. O celular do cliente nunca usa este arquivo.
   Guarda a tela, as peças e a última cópia da loja (quem grava a cópia é o nuvem.js). Desconectou o aparelho: apaga tudo.
   Fica no lugar do aviso-sw.js (só cabe um por endereço), por isso traz os avisos junto. */
importScripts('aviso-sw.js');
const RAIZ = new URL('./', self.location).href, GUARDADO = 'hrequipe:' + new URL(RAIZ).pathname, TELA = RAIZ + '__tela', ESTADO = RAIZ + '__estado', ORIGEM = new URL(RAIZ).origin;
const tempo = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('demorou')), ms))]);

async function guardada(c) {
  const t = await c.match(TELA); if (!t) return null;
  let html = await t.text(); const e = await c.match(ESTADO), i = html.indexOf('window.PC_LOCAL='), f = i < 0 ? -1 : html.indexOf('</script>', i);
  if (f < 0) return null; const dados = e ? (await e.text()).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ') : 'null';
  html = html.slice(0, f + 9) + `<script>PC_LOCAL.semNet=1;(function(e){if(e&&e.estado&&e.ver>=PC_LOCAL.ver){PC_LOCAL.estado=e.estado;PC_LOCAL.ver=e.ver;delete PC_LOCAL.inicio;}})(${dados});</script>` + html.slice(f + 9);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
async function tela(req) {
  const c = await caches.open(GUARDADO), tem = !!await c.match(TELA);
  const rede = fetch(req).then(async r => {
    if (r.status >= 500) throw new Error('servidor');
    if (r.ok && r.headers.get('x-equipe')) { await c.put(TELA, r.clone()); await c.delete(ESTADO); }   // a página nova já traz a loja de agora
    else if (r.ok || r.status === 401 || r.status === 404) await caches.delete(GUARDADO);   // este aparelho não é mais da equipe
    return r;
  });
  if (!tem) return rede;
  rede.catch(() => { });
  try { return await tempo(rede, 7000); } catch (e) { return await guardada(c) || rede; }
}
async function peca(req, foto) {
  const c = await caches.open(GUARDADO);
  if (foto) { const r = await c.match(req); if (r) return r; }
  const rede = fetch(req).then(r => { if (r.status === 200 && r.type === 'basic') { const x = r.clone(); c.match(TELA).then(t => t && c.put(req, x)).catch(() => { }); } return r; });
  if (foto) return rede;
  rede.catch(() => { });
  try { return await tempo(rede, 4000); } catch (e) { return await c.match(req) || await c.match(req, { ignoreSearch: true }) || rede; }
}
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || q.headers.get('range') || q.cache === 'no-store') return;
  const u = new URL(q.url), limpo = u.origin + u.pathname; if (u.origin !== ORIGEM) return;
  if (q.mode === 'navigate') { if (limpo === RAIZ || limpo === RAIZ + 'index.html') e.respondWith(tela(q)); return; }
  const dentro = limpo.startsWith(RAIZ) ? limpo.slice(RAIZ.length) : null;
  if (dentro === null && !u.pathname.startsWith('/kit/')) return;
  if (dentro !== null && (!dentro || /^(api|m|equipe|dono)(\/|$)/.test(dentro) || /\.mp4$/.test(dentro) || /(^|-)sw\.js$/.test(dentro))) return;
  e.respondWith(peca(q, /^(fotos|icons|lojas|mimg)\//.test(dentro || '')));
});
