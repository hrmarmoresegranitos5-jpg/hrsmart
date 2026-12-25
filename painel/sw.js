// HR Smart · painel — sempre busca a versão nova (sem cache do navegador); sem internet, usa a última guardada
const CACHE = 'hrsmart-painel-v90';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('hrsmart-painel') || k.startsWith('painel')) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const rede = e.request.mode === 'navigate' ? fetch(u.href, { cache: 'no-cache' }) : fetch(e.request, { cache: 'no-cache' });
  e.respondWith(rede.then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

// Avisos de pedido de cliente (push do hrsmart-avisos), mesmo com o painel fechado
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = { titulo: 'HR Smart', texto: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'HR Smart', { body: d.texto || '', icon: '../kit/marca/hr-marca-192.png', tag: d.tag || undefined, renotify: true, vibrate: [200, 80, 200], data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => x.url.startsWith(self.registration.scope)); return c ? c.focus() : self.clients.openWindow(url); }));
});
