const CACHE = 'gastos-v2', LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
const SHELL = ['./', './index.html', './manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([c.addAll(SHELL), fetch(LIB, { mode: 'no-cors' }).then(r => c.put(LIB, r)).catch(() => {})])));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('gastos-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Só arquivos do próprio app ficam em cache; chamadas ao Supabase sempre vão para a rede.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // a biblioteca tem versão no endereço e nunca muda: sai do aparelho, para o app abrir sem internet
  if (u.href === LIB) return e.respondWith(caches.match(LIB).then(m => m || fetch(e.request).then(r => { const c2 = r.clone(); caches.open(CACHE).then(c => c.put(LIB, c2)); return r; })));
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
