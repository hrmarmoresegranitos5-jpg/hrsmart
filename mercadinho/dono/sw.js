// App do dono · ao mudar arquivos, aumente a versão abaixo e os ?v= do index.html
const CACHE = 'mercadinho-dono-v35';
const ARQUIVOS = ['./', '../../kit/abertura/abertura.css?v=70', '../../kit/abertura/suave.css?v=70', '../../kit/abertura/viva.css?v=75', '../../kit/abertura/som.js?v=4', '../../kit/abertura/temas.js?v=1', '../../kit/abertura/temas-loja.js?v=1', '../../kit/abertura/viva.js?v=78', '../../kit/loja/loja.css?v=7', '../../kit/loja/loja.js?v=7', '../../kit/instalar/instalar.css?v=2', '../../kit/instalar/instalar.js?v=6', '../../kit/teste/teste.css?v=1', '../../kit/teste/teste.js?v=4', '../../kit/pedido/pedido.js?v=26', '../../kit/marca/apps/dono-192.png', './index.html', './js/dono.js?v=22', '../../kit/acesso/acesso.js?v=1', '../../kit/termos/pede.js?v=1', '../../kit/termos/termos.js?v=3', '../../kit/gestos/gestos.css?v=7', '../../kit/gestos/gestos.js?v=7', '../js/db.js?v=7', '../css/app.css?v=43', '../css/acabamento.css?v=1', '../css/vidro-loja.css?v=9', '../../kit/vidro-jateado/vidro-jateado.css?v=1', '../../kit/vidro-jateado/vidro-jateado.js?v=1', '../../kit/fontes/archivo.woff2', '../firebase-config.js?v=6', './manifest.json', '../icons/icon-192.png', './manifest-padaria.json', '../icons/padaria-192.png', '../js/segmento.js?v=2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mercadinho-dono-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return res; })));
    return;
  }
  if (u.origin !== location.origin || u.searchParams.has('nc')) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true }))));
});
