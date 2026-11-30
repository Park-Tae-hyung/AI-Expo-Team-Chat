// AI 박람회 팀 단톡방 — 알림용 서비스 워커
const VER = 'chat-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: 'AI 박람회 단톡방', body: e.data && e.data.text() }; }
  const title = d.title || 'AI 박람회 단톡방';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '새 메시지가 왔어요',
    tag: d.tag || 'chat',
    renotify: true,
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    data: { room: d.room || '' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const room = (e.notification.data || {}).room || '';
  const url = new URL('./' + (room && room !== 'ALL' ? '?room=' + room : ''), self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope)) { c.postMessage({ type: 'open-room', room }); return c.focus(); }
    }
    return self.clients.openWindow(url);
  })());
});
