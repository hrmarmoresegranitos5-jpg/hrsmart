// Ao mudar qualquer arquivo, aumente a versão do CACHE
const CACHE = 'pedidocerto-v121';
const ARQUIVOS = ['./', './instalar.css?v=2', './instalar.js?v=7', './icons/app-192.png', './natal.js?v=4', './natal-chave.js?v=4', './natal-chave.css?v=1', './abertura/abertura.css?v=70', './abertura/suave.css?v=70', './abertura/viva.css?v=75', './abertura/detalhes.css?v=4', './abertura/som.js?v=4', './abertura/temas.js?v=1', './abertura/temas-loja.js?v=1', './abertura/viva.js?v=78', './abertura/detalhes.js?v=4', './index.html', './privacidade.html', './acabamento-pc.css?v=5', './marca-pc.css?v=5', './marca-pc.js?v=8', './padrao-hr.js?v=7', './atualizar.js?v=5', './padrao-hr.css?v=6', './pdv.js?v=120', './pdv.css?v=119', './caixa.js?v=4', './guia.js?v=1', './atendente.js?v=2', './termos-pc.js?v=1', './atendente.css?v=2', './gestos.js?v=4', './gestos.css?v=4', './botoes.js?v=1', './botoes.css?v=1', './cliente.js?v=1', './monte.js', './monte.js?v=9', './forno.js?v=5', './embala.js?v=4', './ramos.js', './ramos.js?v=7', './nuvem.js', './nuvem.js?v=22', './bar.js?v=12', './bar.css?v=6', './finalizar.css?v=4', './mostra.css?v=4', './mostra.js?v=9', './mostra-pizza.js?v=1', './contas.js?v=8', './numero.js?v=2', './confere.js?v=1', './estoque.js?v=1', './atende.js?v=13', './motoboy.js?v=2', './gestao.js?v=1', './ensaio.js?v=1','./libera.js?v=1', './balanca.js?v=1', './churrasco.js?v=1', './atende.css?v=4', './contas.css?v=5', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];
importScripts('aviso-sw.js');   // avisos na tela de bloqueio
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('pedidocerto-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin && u.hostname !== 'cdnjs.cloudflare.com') return;
  // filme já guardado no aparelho não gasta a internet do cliente de novo
  if (/\/fotos\/bar\/[a-z0-9-]+\.mp4$/.test(u.pathname) && !e.request.headers.get('range')) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.status === 200) { const c = n.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return n; }))); return; }
  // Rede primeiro (sempre a versão nova), cache quando estiver sem internet
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true }))));
});
