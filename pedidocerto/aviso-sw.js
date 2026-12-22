/* Só recebe avisos com a tela fechada. Não guarda páginas nem dados. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch (x) { } e.waitUntil(self.registration.showNotification(d.titulo || 'Pedido Certo', { body: d.texto || '', tag: d.tag, renotify: !!d.tag, icon: 'icons/icon-192.png', vibrate: [120, 60, 120], data: d.v || '' })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => { const l = await self.clients.matchAll({ type: 'window' }); if (l[0]) return l[0].focus(); return self.clients.openWindow(self.registration.scope + (e.notification.data ? '#v=' + e.notification.data : '')); })()); });
