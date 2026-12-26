// HR Smart · painel — sempre busca a versão nova (sem cache do navegador); sem internet, usa a última guardada
<<<<<<< HEAD
const CACHE = 'hrsmart-painel-v100';
=======
const CACHE = 'hrsmart-painel-v99';
>>>>>>> origin/main
// Firebase guardado à parte (mesma cópia dos outros sistemas): o painel abre mesmo sem internet
const FB = 'hr-firebase-10.12.2', FBS = ['app', 'auth', 'firestore'].map(n => `https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}.js`);
const guardaFB = () => caches.open(FB).then(c => Promise.all(FBS.map(u => c.match(u).then(r => r || c.add(u))))).catch(() => {});
self.addEventListener('install', e => { e.waitUntil(guardaFB()); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('hrsmart-painel') || k.startsWith('painel')) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (FBS.includes(u.href)) return e.respondWith(caches.open(FB).then(c => c.match(u.href).then(r => r || fetch(e.request).then(x => { if (x.ok) c.put(u.href, x.clone()); return x; }))));
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const rede = e.request.mode === 'navigate' ? fetch(u.href, { cache: 'no-cache' }) : fetch(e.request, { cache: 'no-cache' });
  e.respondWith(rede.then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

// Avisos de pedido de cliente (push do hrsmart-avisos), mesmo com o painel fechado
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = { titulo: 'HR Smart', texto: e.data ? e.data.text() : '' }; }
  if (/^cvf?-/.test(d.tag || '')) e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ conversa: 1 }))));   // painel aberto: mostra o aviso flutuante na hora
  e.waitUntil(self.registration.showNotification(d.titulo || 'HR Smart', { body: d.texto || '', icon: '../kit/marca/hr-marca-192.png', tag: d.tag || undefined, renotify: true, vibrate: [200, 80, 200], data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => x.url.startsWith(self.registration.scope)); return c ? (url.includes('#') && c.navigate ? c.navigate(url).then(x => (x || c).focus()).catch(() => c.focus()) : c.focus()) : self.clients.openWindow(url); }));
});
