// Sexta-feira · guarda a tela pra abrir rápido; dados e IA sempre pela internet
const CACHE = 'sexta-v20';
const BASE = ['./', '../kit/botoes/botoes.css?v=1', '../kit/botoes/botoes.js?v=1', './index.html', './css/sexta.css?v=10', './js/nucleo.js?v=1', './js/apresenta.js?v=2', './js/apresenta-dados.js?v=1', './js/manual.js?v=1', './js/voz.js?v=2', './js/acoes.js?v=2', './js/nomes.js?v=1', '../painel/js/regras.js?v=1', '../painel/js/pix.js?v=1', './css/apresenta.css?v=1', '../kit/fontes/archivo.woff2', './js/sexta.js?v=16', './manifest.json', './icons/sexta-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sexta-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/sexta/')) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
