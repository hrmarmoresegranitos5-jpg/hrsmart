// Provedor · abre sem internet depois da primeira visita. Ao mudar qualquer arquivo, suba a versão.
const CACHE = 'provedor-v7', K = '../kit/';
const ARQ = ['./', 'app.css', 'app.js', 'extra.js', 'extra.css', 'mais.js', 'vivo.js', 'vivo.css', 'tempo.js', 'tempo.css', 'pro.js', 'qr.js', 'dados.js', 'lojas/cactusnet.js', 'img/cactusnet.png', K + 'fontes/archivo.woff2', K + 'vidro-jateado/vidro-jateado.css', K + 'vidro-jateado/vidro-jateado.js', K + 'chave/chave.css', K + 'botoes/botoes.css', K + 'botoes/botoes.js', K + 'aviso/aviso.css', K + 'aviso/aviso.js', K + 'apresentacao/apresentacao.css', K + 'apresentacao/apresentacao.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARQ.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('provedor-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
