// Ao mudar qualquer arquivo, aumente a versão abaixo junto com os ?v=2 do index.html e dos imports
const CACHE = 'mercadinho-v78';
const ARQUIVOS = ['./', './index.html', './css/app.css?v=34', './js/app.js?v=76', '../kit/aviso/aviso.css?v=25', '../kit/aviso/aviso.js?v=25', '../kit/pedido/pedido.css?v=25', '../kit/pedido/pedido.js?v=25', '../kit/apresentacao/apresentacao.css?v=2', './css/acabamento.css?v=1', '../kit/fontes/archivo.woff2', '../kit/apresentacao/apresentacao.js?v=2', './css/caprichado.css?v=7', './js/db.js?v=4', './js/qr.js?v=2', './firebase-config.js?v=5', './manifest.json', './cliente.html', './tv.html', './demo/doce-lar.png', './icons/icon-192.png', './icons/icon-512.png', './manifest-padaria.json', './icons/padaria-192.png', './icons/padaria-512.png', './js/segmento.js?v=1'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mercadinho-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Firebase (gstatic): guarda pra abrir o caixa mesmo sem internet
  if (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return res; })));
    return;
  }
  if (u.origin !== location.origin) return;
  // Rede primeiro (sempre pega a versão nova), cache se estiver sem internet
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true }))));
});
