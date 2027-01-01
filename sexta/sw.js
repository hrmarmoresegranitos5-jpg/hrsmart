// Sexta-feira · guarda a tela pra abrir rápido; dados e IA sempre pela internet
const CACHE = 'sexta-v50';
const BASE = ['./', '../kit/botoes/botoes.css?v=1', '../kit/botoes/botoes.js?v=1', './index.html', './css/sexta.css?v=14', './js/nucleo.js?v=1', './js/apresenta.js?v=5', './js/apresenta-dados.js?v=1', './js/manual.js?v=1', './js/voz.js?v=5', './js/ouvido.js?v=4', './js/andamento.js?v=2', './js/acoes.js?v=3', './js/nomes.js?v=1', './js/visita.js?v=7', './js/loja-hr.js?v=2', './css/visita.css?v=3', '../kit/chave/chave.css?v=1', '../painel/js/regras.js?v=1', '../painel/js/pix.js?v=1', './css/apresenta.css?v=2', '../kit/fontes/archivo.woff2', './js/sexta.js?v=41', '../painel/js/bomdia.js?v=1', './js/obra.js?v=8', './js/sala.js?v=4', './css/sala.css?v=2', './js/cara.js?v=2', './css/cara.css?v=2', './js/proposta.js?v=1', './css/proposta.css?v=1', './js/melhorias.js?v=1', './js/melhorias-dados.js?v=1', './css/melhorias.css?v=1', './js/videos.js?v=1', './css/videos.css?v=1', './css/vidro.css?v=2', './js/vitrine.js?v=1', '../kit/marca/hr-marca-512.png', '../kit/cores/cores.js', '../kit/fontes/jetbrains-mono-400.woff2', '../kit/fontes/jetbrains-mono-600.woff2', './css/obra.css?v=7', './js/sigilo.js?v=1', './manifest.json', './icons/sexta-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sexta-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // programa da voz própria: guardado à parte, não sai quando o Sexta-feira atualiza (os arquivos grandes o trabalhador guarda em hr-voz-1)
  if (e.request.method === 'GET' && u.origin === location.origin && /\/kit\/(voz|ouvido)\/.*\.m?js$/.test(u.pathname)) return e.respondWith(caches.open('hr-voz-js').then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/sexta/')) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
