// Loja de celulares · funciona sem internet depois da primeira vez
const CACHE = 'celulares-v15';
const ARQ = ['./', '../kit/instalar/instalar.css?v=2', '../kit/instalar/instalar.js?v=2', '../kit/marca/apps/celulares-192.png', '../kit/natal/natal.js?v=2', '../kit/natal/natal-chave.js?v=1', '../kit/chave/chave.css?v=1', '../kit/botoes/botoes.css?v=1', '../kit/botoes/botoes.js?v=1', './index.html', './vitrine.html', './css/cel.css?v=5', './css/vitrine.css?v=3', './js/cel.js?v=11', '../kit/gestos/gestos.css?v=7', '../kit/gestos/gestos.js?v=7', './js/apresentacao-demo.js?v=1', '../kit/apresentacao/apresentacao.css?v=2', '../kit/apresentacao/apresentacao.js?v=2', './js/base.js?v=4', './js/vitrine.js?v=4', '../mercadinho/css/app.css?v=25', '../mercadinho/js/qr.js?v=2', './icon.png', './manifest.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('celulares-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true }))));
});
