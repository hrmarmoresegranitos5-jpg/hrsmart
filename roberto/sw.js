// Abre sem internet depois da primeira visita. Mudou qualquer arquivo: subir a versão.
const CACHE = 'roberto-v6', K = '../kit/';
const ARQ = ['./', 'app.css', 'app.js', 'rede.js', 'regras.js', 'leitor.js', 'atendente.js', 'fala.js', 'video/localizacao.mp4', 'dados.js', 'config.js', 'manifest.json', 'privacidade.html', 'img/logo.jpg', 'img/app-192.png', 'img/app-512.png', K + 'fontes/archivo.woff2', ...['vidro-jateado/vidro-jateado', 'aviso/aviso', 'botoes/botoes', 'apresentacao/apresentacao'].flatMap(x => [K + x + '.css', K + x + '.js']), K + 'chave/chave.css'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(ARQ.map(u => c.add(new Request(u, { cache: 'reload' }))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('roberto-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
