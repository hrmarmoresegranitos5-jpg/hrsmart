// Ao mudar qualquer arquivo, aumente a versão abaixo junto com os ?v=119 do index.html
const CACHE = 'barbearia-v219';
const ARQUIVOS = ['./', '../kit/botoes/botoes.css?v=1', '../kit/botoes/botoes.js?v=1', './index.html', './agendar.html', './css/app.css?v=182', './css/caprichado.css?v=6', './css/cantos.css?v=2', './css/vidro-hr.css?v=8', './cartao.html', './css/cartao.css?v=143', './js/cartao.js?v=177', './manifest-cartao.json', './css/agendar.css?v=174', '../kit/gestos/gestos.css?v=7', '../kit/gestos/gestos.js?v=7', '../kit/instalar/instalar.css?v=2', '../kit/instalar/instalar.js?v=3', '../kit/teste/teste.css?v=1', '../kit/teste/teste.js?v=1', '../kit/loja/loja.css?v=2', '../kit/loja/loja.js?v=2', '../kit/cliente/cliente.js?v=1', './js/app.js?v=201', '../kit/aviso/aviso.css?v=25', '../kit/aviso/aviso.js?v=25', '../kit/pedido/pedido.css?v=25', '../kit/pedido/pedido.js?v=25', './js/core.js?v=177', './js/db.js?v=119', './js/db.js?v=144', './js/db.js?v=195', './js/seed.js?v=196', './js/agendar.js?v=187', './js/qr.js?v=119', './css/intro.css?v=119', './js/demo-marca.js?v=1', './js/intro.js?v=120', './manifest.json', './icons/hr-192.png', './icons/hr-512.png', './icons/badge-96.png', './img/logo.png'];
// Firebase guardado à parte (não some quando a versão muda): o sistema abre mesmo sem internet
const FB = 'hr-firebase-10.12.2', FBS = ['app', 'auth', 'firestore'].map(n => `https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}.js`);
const guardaFB = () => caches.open(FB).then(c => Promise.all(FBS.map(u => c.match(u).then(r => r || c.add(u))))).catch(() => {});
const doFB = req => caches.open(FB).then(c => c.match(req.url).then(r => r || fetch(req).then(x => { if (x.ok) c.put(req.url, x.clone()); return x; })));
// Internet ruim: a página que não chega em 5 s abre pela cópia do aparelho
const naHora = (req, rede) => req.mode !== 'navigate' ? rede : Promise.race([rede, new Promise(k => setTimeout(k, 5000)).then(() => caches.match(req, { ignoreSearch: true })).then(r => r || rede)]);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => { guardaFB(); }).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('barbearia-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (FBS.includes(u.href)) return e.respondWith(doFB(e.request));
  if (u.pathname === '/api/fidelidade' || u.searchParams.has('k') || e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase e Google passam direto
  // Rede primeiro (sempre pega a versão nova), cache se estiver sem internet
  // páginas e o próprio sistema: sempre pergunta ao servidor (não usa cópia velha do navegador)
  const fresco = e.request.mode === 'navigate' || /\.(html|js|css)$/.test(u.pathname) ? { cache: 'no-cache' } : {};
  e.respondWith(naHora(e.request, fetch(e.request, fresco).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match(e.request, { ignoreSearch: true })))));
});

// Avisos no celular (chegam mesmo com o app fechado)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = { titulo: 'Bittencourtt', texto: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Bittencourtt Barbershop', {
    body: d.texto || '', icon: 'icons/hr-192.png', badge: 'icons/badge-96.png', tag: d.tag || undefined, renotify: true,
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
