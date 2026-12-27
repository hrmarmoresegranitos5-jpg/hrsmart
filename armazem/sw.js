/* Guarda a demonstração inteira no aparelho: abre na loja do cliente mesmo sem internet. Só mexe nas cópias dela (adg-). */
const CACHE = 'adg-v7';
const BASE = ['./', '../kit/fontes/archivo.woff2', '../kit/vidro-jateado/vidro-jateado.css', './index.html', './loja/', './painel/', './cartao/', './demo/fb.js?v=3', './demo/seed.js?v=3', './demo/armazem.css?v=3', './demo/barra.js?v=2', './img/logo.svg', ...[1, 2, 3, 4, 5, 6].map(n => `./img/polo-${n}.jpg`), '../kit/apresentacao/apresentacao.css?v=2', '../kit/apresentacao/apresentacao.js?v=2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await Promise.all(BASE.map(u => c.add(new Request(u, { cache: 'no-cache' })).catch(() => {})));
  // tudo o que as duas páginas pedem (estilos, telas e os arquivos que elas importam)
  const visto = new Set(), segue = async (u) => {
    u = new URL(u); u.hash = ''; if (u.origin !== location.origin || visto.has(u.href)) return; visto.add(u.href);
    const r = await c.match(u.href) || await fetch(u.href, { cache: 'no-cache' }).then(async x => { if (x.ok) await c.put(u.href, x.clone()); return x; }).catch(() => null); if (!r || !r.ok) return;
    const js = /\.js$/.test(u.pathname), html = /(\/|\.html)$/.test(u.pathname); if (!js && !html) return; const t = await r.clone().text(), l = [];
    if (html) for (const m of t.matchAll(/(?:src|href)="(\.[^"#]+\.(?:js|css|svg|png|json)(?:\?[^"]*)?)"/g)) l.push(m[1]);
    if (js) for (const m of t.matchAll(/(?:from\s*|import\()['"](\.[^'"]+)['"]/g)) l.push(m[1]);
    await Promise.all(l.map(x => segue(new URL(x, u).href)));
  };
  await segue(new URL('./loja/', location.href).href); await segue(new URL('./painel/', location.href).href); await segue(new URL('./cartao/', location.href).href);
}).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('adg-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('t')) return;
  const copia = () => caches.match(r, r.mode === 'navigate' ? { ignoreSearch: true } : {});
  e.respondWith(new Promise((ok, no) => {
    let fim = false; const da = x => { if (!fim && x) { fim = true; ok(x); } }, t = setTimeout(() => copia().then(da), 3000);
    fetch(r).then(x => { clearTimeout(t); if (x.ok && x.status === 200) { const k = x.clone(); caches.open(CACHE).then(c => c.put(r, k)).catch(() => {}); } da(x); }).catch(err => { clearTimeout(t); copia().then(m => m ? da(m) : fim || no(err)); });
  }));
});
