const CACHE = "bc-painel-v6-r22";
const SHELL = ["./", "./index.html", "./config.js", "./style.css", "./painel.js", "./ui.js", "./catalog.js", "./codigos.js", "./atualizar.js", "./importar.js", "./gestao.js", "./forma.js", "./visual.js", "./forma.css", "./imprimir.js", "./codigos.css", "./ui.css", "./tablet.css", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./icon.svg"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  // Só arquivos do próprio site. Firebase, Google e fontes passam direto.
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || (r.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
