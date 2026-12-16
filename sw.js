/* spillwise service worker: works offline after the first visit. */
const V = 'spillwise-v3-1';
const FILES = ['./', 'index.html', 'css/app.css', 'js/data.js', 'js/ml.js', 'js/lang.js', 'js/i18n.js', 'js/app.js', 'js/rail.js', 'js/catalogue.js', 'assets/icon.svg', 'assets/icon-192.png', 'manifest.webmanifest', 'js/spill.js', 'js/motion.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && new URL(e.request.url).origin === location.origin) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html'))));
});
