// Ítalo Lopes · abre sem internet depois da primeira visita. Ao mudar qualquer arquivo, suba a versão.
const CACHE = 'italo-v1';
const ARQ = ['./', './index.html', './fontes/bodoni-italic.woff2', './fontes/bodoni-normal.woff2', './fontes/manrope.woff2', './img/icone.png', './img/logo-azul.png', './img/logo-branco.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARQ.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('italo-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// rede primeiro (sempre a versão nova); as fotos vistas ficam guardadas
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
