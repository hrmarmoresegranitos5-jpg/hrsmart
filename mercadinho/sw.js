// Ao mudar qualquer arquivo, aumente a versão abaixo junto com os ?v=2 do index.html e dos imports
const CACHE = 'mercadinho-v119';
const ARQUIVOS = ['./', '../kit/cores/cara.js?v=1', './js/novas.js?v=1', '../kit/novas/novas.css?v=1', '../kit/novas/novas.js?v=1', '../kit/instalar/instalar.css?v=2', '../kit/instalar/instalar.js?v=6', '../kit/teste/teste.css?v=1', '../kit/teste/teste.js?v=4', '../kit/marca/apps/mercadinho-192.png', '../kit/marca/apps/padaria-192.png', '../kit/natal/natal.js?v=4', '../kit/natal/natal-chave.js?v=4', '../kit/chave/chave.css?v=1', '../kit/abertura/abertura.css?v=70', '../kit/abertura/suave.css?v=70', '../kit/abertura/viva.css?v=75', '../kit/abertura/detalhes.css?v=4', '../kit/abertura/som.js?v=4', '../kit/abertura/temas.js?v=1', '../kit/abertura/temas-loja.js?v=1', '../kit/abertura/viva.js?v=78', '../kit/abertura/detalhes.js?v=4', '../kit/botoes/botoes.css?v=1', '../kit/botoes/botoes.js?v=1', './index.html', './css/app.css?v=43', '../kit/gestos/gestos.css?v=7', '../kit/gestos/gestos.js?v=7', '../kit/loja/loja.css?v=7', '../kit/loja/loja.js?v=7', './js/app.js?v=102', '../kit/acesso/acesso.js?v=1', '../kit/termos/termos.js?v=2', '../kit/aviso/aviso.css?v=26', '../kit/aviso/aviso.js?v=72', '../kit/pedido/pedido.css?v=25', '../kit/pedido/pedido.js?v=26', '../kit/apresentacao/apresentacao.css?v=2', './css/acabamento.css?v=1', './css/vidro-loja.css?v=9', '../kit/vidro-jateado/vidro-jateado.css?v=1', '../kit/vidro-jateado/vidro-jateado.js?v=1', '../kit/irpara/irpara.css?v=1', '../kit/irpara/irpara.js?v=1', '../kit/fontes/archivo.woff2', '../kit/apresentacao/apresentacao.js?v=2', './css/caprichado.css?v=7', './js/db.js?v=7', './js/qr.js?v=2', './firebase-config.js?v=6', './manifest.json', './cliente.html', './tv.html', './demo/doce-lar.png', './icons/icon-192.png', './icons/icon-512.png', './manifest-padaria.json', './icons/padaria-192.png', './icons/padaria-512.png', './js/segmento.js?v=2'];
// Firebase guardado à parte (não some quando a versão muda): o sistema abre mesmo sem internet
const FB = 'hr-firebase-10.12.2', FBS = ['app', 'auth', 'firestore'].map(n => `https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}.js`);
const guardaFB = () => caches.open(FB).then(c => Promise.all(FBS.map(u => c.match(u).then(r => r || c.add(u))))).catch(() => {});
const doFB = req => caches.open(FB).then(c => c.match(req.url).then(r => r || fetch(req).then(x => { if (x.ok) c.put(req.url, x.clone()); return x; })));
// Internet ruim: a página que não chega em 5 s abre pela cópia do aparelho
const naHora = (req, rede) => req.mode !== 'navigate' ? rede : Promise.race([rede, new Promise(k => setTimeout(k, 5000)).then(() => caches.match(req, { ignoreSearch: true })).then(r => r || rede)]);
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => { guardaFB(); }).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mercadinho-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (FBS.includes(u.href)) return e.respondWith(doFB(e.request));
  // Firebase (gstatic): guarda pra abrir o caixa mesmo sem internet
  if (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return res; })));
    return;
  }
  if (u.origin !== location.origin) return;
  if (u.searchParams.has('nc')) return; // conferência de versão: não guarda, senão a memória enche com uma cópia a cada 90 s
  // Rede primeiro e conferindo na internet (sem 'no-cache' o navegador devolvia a página antiga por até 10 min); cache se estiver sem internet
  const rede = e.request.mode === 'navigate' ? fetch(u.href, { cache: 'no-cache', credentials: 'same-origin', redirect: 'manual' }) : fetch(e.request);
  e.respondWith(naHora(e.request, rede.then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })))));
});
