/**
 * Saveur service worker.
 *
 * The production build inlines all JS/CSS into index.html, so the "app shell"
 * is a single document. That makes caching simple: keep the shell fresh in the
 * background, serve it instantly, and cache food photography as it is seen.
 *
 * Bump CACHE_VERSION whenever you ship — it discards the old caches.
 */
const CACHE_VERSION = 'saveur-v2';
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const IMAGE_CACHE = `${CACHE_VERSION}-images`;
const MAX_IMAGES = 120;

const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-maskable.svg',
  './icon-mono.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      // Individual failures should not abort the whole install.
      .then((cache) => Promise.allSettled(SHELL_ASSETS.map((a) => cache.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !k.startsWith(CACHE_VERSION)).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

/** Keep the image cache from growing without bound. */
async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  if (keys.length <= max) return;
  await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)));
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Navigations: network-first so a refresh picks up a new deploy,
  // falling back to the cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Food photography and fonts: cache-first, they never change per URL.
  const isImage =
    request.destination === 'image' ||
    url.hostname.includes('images.pexels.com') ||
    url.hostname.includes('fonts.gstatic.com');

  if (isImage) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request)
            .then((res) => {
              if (res.ok || res.type === 'opaque') {
                const copy = res.clone();
                caches.open(IMAGE_CACHE).then((c) => {
                  c.put(request, copy);
                  trimCache(IMAGE_CACHE, MAX_IMAGES);
                });
              }
              return res;
            })
            .catch(() => hit)
      )
    );
    return;
  }

  // Recipe API: network-first, fall back to the last good response offline.
  if (url.hostname.includes('themealdb.com')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(request, copy));
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Everything else same-origin: cache-first.
  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request)));
  }
});
