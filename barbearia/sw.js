// Ao mudar qualquer arquivo, aumente a versão abaixo junto com os ?v=28 do index.html
const CACHE = 'barbearia-v28';
const ARQUIVOS = ['./', './index.html', './agendar.html', './css/app.css?v=28', './css/agendar.css?v=28', './js/app.js?v=28', './js/core.js?v=28', './js/db.js?v=28', './js/seed.js?v=28', './js/agendar.js?v=28', './css/intro.css?v=28', './js/intro.js?v=28', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './img/logo.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase e Google passam direto
  // Rede primeiro (sempre pega a versão nova), cache se estiver sem internet
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match(e.request, { ignoreSearch: true }))));
});
