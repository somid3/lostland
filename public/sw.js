/* Lostland service worker — lets the installed app open without a
   connection. Deliberately conservative:
     • pages          → network first, cached copy only when offline
     • build assets   → cache first (/_next/static files are content-hashed)
     • images + daily → cached copy at once, refreshed in the background
   Audio and video are never cached (large, range-requested). */
const VERSION = 'lostland-v1';
const PAGES = `${VERSION}-pages`;
const ASSETS = `${VERSION}-assets`;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const put = (cacheName, request, response) => {
  if (response && response.ok && response.type === 'basic') {
    const copy = response.clone();
    caches.open(cacheName).then((cache) => cache.put(request, copy));
  }
  return response;
};

/** A language home page (/en, /fa …) the visitor has opened before. */
const anyHome = () =>
  caches.open(PAGES).then((cache) =>
    cache.keys().then((keys) => {
      const home = keys.find((k) => /^\/[a-z]{2}$/.test(new URL(k.url).pathname) && !new URL(k.url).search);
      return home ? cache.match(home) : undefined;
    }),
  );

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.headers.has('range') || /^\/(soundtracks|videos)\//.test(url.pathname)) return;

  // hashed build output never changes
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((res) => put(ASSETS, request, res))),
    );
    return;
  }

  // the daily texts: the newest copy when online, the saved one when not
  if (url.pathname.startsWith('/data/')) {
    event.respondWith(
      fetch(request)
        .then((res) => put(ASSETS, request, res))
        .catch(() => caches.match(request)),
    );
    return;
  }

  // the Music catalog's answers (/api/music): the network first; offline,
  // only the answer to the very same question (another query's songs
  // would be wrong), so Saved still shows the songs it showed before
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((res) => put(PAGES, request, res))
        .catch(() => caches.match(request).then((hit) => hit || Response.error())),
    );
    return;
  }

  // artwork and icons: fast from cache, refreshed quietly
  if (url.pathname.startsWith('/images/') || /\.(png|svg|webmanifest)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((hit) => {
        const fresh = fetch(request).then((res) => put(ASSETS, request, res));
        return hit || fresh;
      }),
    );
    return;
  }

  // pages (and their data requests): always try the network first
  event.respondWith(
    fetch(request)
      .then((res) => put(PAGES, request, res))
      .catch(() =>
        caches
          .match(request)
          .then((hit) => hit || caches.match(request, { ignoreSearch: true }))
          // "/" redirects to a language home; offline, open one already visited
          .then((hit) => hit || (request.mode === 'navigate' ? anyHome() : undefined))
          .then((hit) => hit || Response.error()),
      ),
  );
});
