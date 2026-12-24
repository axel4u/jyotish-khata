// Newest version when online, last seen version when offline.
const FILES = ['./', 'app.js', 'parser.js', 'style.css', 'sheet.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open('khata').then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Printers and PDFs come live from the launcher and hold client names, so they are never cached.
  if (e.request.method !== 'GET' || url.origin !== location.origin || /\/(printers|pdf)$/.test(url.pathname)) return;
  // Ask the site itself: the browser's own copy can be old, and old and new files must not mix.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open('khata').then(c => c.put(e.request, copy))); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
