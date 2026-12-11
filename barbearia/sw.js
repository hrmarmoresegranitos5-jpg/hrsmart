// Ao mudar qualquer arquivo, aumente a versão abaixo junto com os ?v=103 do index.html
const CACHE = 'barbearia-v103';
const ARQUIVOS = ['./', './index.html', './agendar.html', './css/app.css?v=103', './css/agendar.css?v=103', './js/app.js?v=103', './js/core.js?v=103', './js/db.js?v=103', './js/seed.js?v=103', './js/agendar.js?v=103', './js/qr.js?v=103', './css/intro.css?v=103', './js/intro.js?v=103', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/badge-96.png', './img/logo.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase e Google passam direto
  // Rede primeiro (sempre pega a versão nova), cache se estiver sem internet
  // páginas e o próprio sistema: sempre pergunta ao servidor (não usa cópia velha do navegador)
  const fresco = e.request.mode === 'navigate' || /\.(html|js|css)$/.test(u.pathname) ? { cache: 'no-cache' } : {};
  e.respondWith(fetch(e.request, fresco).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match(e.request, { ignoreSearch: true }))));
});

// Avisos no celular (chegam mesmo com o app fechado)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = { titulo: 'Bittencourtt', texto: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Bittencourtt Barbershop', {
    body: d.texto || '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: d.tag || undefined, renotify: true,
    vibrate: [220, 90, 220, 90, 320], timestamp: Date.now(), data: { url: d.url || './' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.focus(); return c.navigate ? c.navigate(url).catch(() => {}) : null; }
    return self.clients.openWindow(url);
  }));
});
