/* Notification-only service worker: does not cache private responses. */
self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { /* Ignore malformed payload. */ }
  const title = typeof payload.title === 'string' ? payload.title.slice(0, 80) : 'Mening Mahallam';
  const body = typeof payload.body === 'string' ? payload.body.slice(0, 150) : 'Yangi xabar';
  const url = payload.url === '/chat/community?open=group' ? payload.url : '/chat/community';
  event.waitUntil(self.registration.showNotification(title, { body, icon: '/icon.svg', badge: '/logo-mark.svg', data: { url }, tag: 'mm-community' }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const path = event.notification.data?.url === '/chat/community?open=group' ? '/chat/community?open=group' : '/chat/community';
  event.waitUntil((async () => {
    const url = new URL(path, self.location.origin).href;
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const client = windows.find(item => new URL(item.url).origin === self.location.origin);
    if (client) { await client.navigate(url); return client.focus(); }
    return self.clients.openWindow(url);
  })());
});
