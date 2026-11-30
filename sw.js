/* sw.js: the "service worker" (offline helper)
   It keeps a saved copy of the app on the phone, so the app opens with no signal.

   Strategy: SAVED COPY FIRST.
   1. Open the app  -> hand over the saved copy right away (instant, works offline).
   2. Meanwhile     -> quietly download a fresh copy and save it for next time.
   So after an update is pushed, you'll see it the SECOND time you open the app.

   When you change which files the app needs, update FILES and bump the version in CACHE.
*/
const CACHE = 'repzone-v5';
const FILES = [
  './', 'index.html', 'manifest.json',
  'css/style.css',
  'css/themes/mac.css',
  'css/themes/ipod.css',
  'css/themes/space.css',
  'css/themes/yarn.css',
  'css/themes/less.css',
  'css/themes/more.css',
  'css/themes/field.css',
  'css/themes/meme.css',
  'css/themes/sea.css',
  'css/themes/sheet.css',
  'css/themes/kpop.css',
  'css/themes/metal.css',
  'js/data.js', 'js/sprite.js', 'js/themes.js', 'js/app.js',
  'icons/icon-180.png', 'icons/icon-512.png',
];

// iPhones refuse to show a saved page that was "redirected" on its way in.
// This makes a clean copy of a response with the redirect history removed.
async function clean(res) {
  if (!res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

// INSTALL: download every file the app needs and save it.
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const f of FILES) {
      const res = await fetch(f, { cache: 'reload' });   // skip the browser's own short-term memory
      if (!res.ok) throw new Error('Could not save ' + f);
      await cache.put(f, await clean(res));
    }
    await self.skipWaiting();
  })());
});

// ACTIVATE: throw away saved copies from older versions.
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// FETCH: every time the app asks for a file.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';   // true when opening the app itself

  // Quietly fetch a fresh copy and save it for next time (fails silently when offline).
  const refresh = (async () => {
    try {
      const res = await fetch(e.request);
      if (res.ok || res.type === 'opaque') {
        const cache = await caches.open(CACHE);
        await cache.put(isPage ? './' : e.request, await clean(res.clone()));
      }
      return res;
    } catch (err) { return null; }
  })();
  e.waitUntil(refresh);

  // Answer right away with the saved copy if there is one.
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = isPage
      ? (await cache.match('./')) || (await cache.match('index.html'))
      : await cache.match(e.request, { ignoreSearch: true });
    if (saved) return saved;
    const fresh = await refresh;
    return fresh || new Response('Offline, and this file was never saved.', { status: 503 });
  })());
});
