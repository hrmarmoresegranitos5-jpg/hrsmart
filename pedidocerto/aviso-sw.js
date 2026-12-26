/* Avisos na tela de bloqueio e com o app fechado. Não guarda páginas nem dados. Também é usado pelo sw.js. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const mostraAviso = d => {
  const mesa = d.vou, o = { body: d.texto || '', tag: d.tag, renotify: !!d.tag && !d.quieto, silent: !!d.quieto, icon: 'icons/icon-192.png', badge: 'icons/sino-96.png', timestamp: Date.now(), requireInteraction: !!mesa, data: { v: d.v || '', vou: d.vou || '', url: d.url || '', demo: d.demo || 0 }, ...(d.quieto ? {} : { vibrate: mesa ? [220, 90, 220, 90, 320] : [120, 60, 120] }), ...(mesa ? { actions: [{ action: 'vou', title: 'Tô indo' }, { action: 'depois', title: 'Agora não' }] } : {}) };
  return self.registration.showNotification(d.titulo || 'Pedido Certo', o);
};
const espera = ms => new Promise(r => setTimeout(r, ms));
// outro garçom assumiu: o aviso muda sem barulho e sai sozinho da tela de bloqueio
const some = async (d, ms) => { await mostraAviso({ ...d, quieto: 1, vou: '' }); await espera(ms || 6000); (await self.registration.getNotifications({ tag: d.tag })).forEach(n => { if (n.silent) n.close(); }); };
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch (x) { } e.waitUntil(d.some ? some(d) : mostraAviso(d)); });
self.addEventListener('message', e => { const d = e.data || {}; if (d.testaAviso) e.waitUntil(espera(d.em || 6000).then(() => mostraAviso(d.testaAviso))); });
async function abre(d, vou) {
  const l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }), c = l.find(x => !d.url || x.url.split('#')[0] === d.url.split('#')[0]) || l[0];
  if (c) { c.postMessage({ avisoAbriu: { v: d.v, vou: vou ? d.vou : '' } }); try { return await c.focus(); } catch (x) { return; } }
  return self.clients.openWindow((d.url || self.registration.scope).split('#')[0] + '#v=' + (d.v || 'garcom') + (vou && d.vou ? '&vou=' + encodeURIComponent(d.vou) : ''));
}
self.addEventListener('notificationclick', e => {
  const n = e.notification, d = n.data && typeof n.data === 'object' ? n.data : { v: n.data || '' }; n.close(); if (e.action === 'depois') return;
  e.waitUntil((async () => {
    if (e.action !== 'vou' || d.demo) return abre(d, e.action === 'vou');
    // "Tô indo" direto da tela de bloqueio: o servidor confere quem é e se ninguém foi antes
    try {
      const s = await self.registration.pushManager.getSubscription(), r = await fetch('api/vou', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: d.vou, ep: s && s.endpoint }) }), j = await r.json();
      if (j.abra) return abre(d, 1);
      return mostraAviso({ titulo: j.titulo || 'Não deu para assumir', texto: j.texto || 'Abra o app do garçom.', tag: n.tag, v: 'garcom', quieto: 1 });
    } catch (x) { return mostraAviso({ titulo: 'Sem internet', texto: 'Ninguém ficou sabendo ainda. Toque para tentar pelo app.', tag: n.tag, v: 'garcom' }); }
  })());
});
