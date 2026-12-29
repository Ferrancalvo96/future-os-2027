const cacheName = 'side-out-offline-v1';
self.addEventListener('install', (e) =>
  e.waitUntil(caches.open(cacheName).then((c) => c.add('/offline.html'))),
);
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate' && e.request.method === 'GET')
    e.respondWith(
      fetch(e.request).catch(() => caches.open(cacheName).then((c) => c.match('/offline.html'))),
    );
});
