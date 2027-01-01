// Ao mudar qualquer arquivo, aumente a versão abaixo junto com os ?v=119 do index.html
const CACHE = 'barbearia-v254';
const ARQUIVOS = ['./', '../kit/cores/cara.js?v=1', '../kit/natal/natal.js?v=4', '../kit/natal/natal-chave.js?v=4', '../kit/botoes/botoes.css?v=1', '../kit/botoes/botoes.js?v=1', './index.html', './agendar.html', './css/app.css?v=186', './css/caprichado.css?v=9', './css/cantos.css?v=2', './css/vidro-hr.css?v=8', './cartao.html', './privacidade.html', './css/cartao.css?v=165', './js/cartao.js?v=182', './manifest-cartao.json', './css/agendar.css?v=177', '../kit/gestos/gestos.css?v=7', '../kit/gestos/gestos.js?v=7', '../kit/instalar/instalar.css?v=2', '../kit/instalar/instalar.js?v=6', '../kit/teste/teste.css?v=1', '../kit/teste/teste.js?v=4', '../kit/loja/loja.css?v=7', '../kit/loja/loja.js?v=7', '../kit/cliente/cliente.js?v=1', './js/app.js?v=223', './js/sigilo.js?v=1', '../kit/aviso/aviso.css?v=26', '../kit/aviso/aviso.js?v=72', '../kit/pedido/pedido.css?v=25', '../kit/pedido/pedido.js?v=26', './js/core.js?v=178', './js/db.js?v=201', './js/seed.js?v=200', './js/agendar.js?v=195', './js/folga.js?v=1', './js/figurinhas.js?v=3', './js/revisao.js?v=1', '../kit/termos/termos.js?v=1', '../kit/acesso/acesso.js?v=1', './img/fig/marcado-frente.webp', './img/fig/obrigada-tras.webp', './img/fig/obrigada-frente.webp', './img/fig/regua-tras.webp', './img/fig/regua-frente.webp', './js/qr.js?v=115', './css/intro.css?v=119', './js/demo-marca.js?v=2', './js/intro.js?v=122', '../kit/abertura/som.js?v=4', '../kit/abertura/temas.js?v=1', '../kit/abertura/abertura.css?v=70', '../kit/abertura/suave.css?v=70', '../kit/abertura/viva.css?v=75', '../kit/abertura/detalhes.css?v=4', '../kit/abertura/viva.js?v=78', '../kit/abertura/detalhes.js?v=4', './manifest.json', './icons/hr-192.png', './icons/hr-512.png', './icons/badge-96.png', './img/logo.png'];
importScripts('../kit/aviso/push.js?v=3');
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
  if (u.pathname === '/api/fidelidade' || u.searchParams.has('k') || u.searchParams.has('nc') || e.request.method !== 'GET' || u.origin !== location.origin) return; // Firebase e Google passam direto
  // Rede primeiro (sempre pega a versão nova), cache se estiver sem internet
  // páginas e o próprio sistema: sempre pergunta ao servidor (não usa cópia velha do navegador)
  const fresco = e.request.mode === 'navigate' || /\.(html|js|css)$/.test(u.pathname) ? { cache: 'no-cache' } : {};
  e.respondWith(naHora(e.request, fetch(e.request, fresco).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match(e.request, { ignoreSearch: true })))));
});

// Avisos no celular (chegam mesmo com o app fechado)
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch { d = { titulo: 'Novo aviso', texto: e.data ? e.data.text() : '' }; }
  // com a logo da barbearia, guardada pelo app (HRAviso.marca)
  e.waitUntil(HRPush.daLoja(d, 'barbearia', 'Novo aviso', { renotify: !!d.tag, vibrate: [220, 90, 220, 90, 320] }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); if (e.action === 'depois') return;
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.registration.scope));
    if (c) { c.focus(); return c.navigate ? c.navigate(url).catch(() => {}) : null; }
    return self.clients.openWindow(url);
  }));
});
