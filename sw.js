// Service worker: keeps a copy of the app on the phone so it opens with no signal.
// Strategy: try the network first (so updates show up), fall back to the saved copy.
const CACHE = 'repzone-v3';
const FILES = [
  './', 'index.html', 'manifest.json',
  'css/style.css', 'css/themes.css',
  'js/data.js', 'js/sprite.js', 'js/themes.js', 'js/app.js',
  'icons/icon-180.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
