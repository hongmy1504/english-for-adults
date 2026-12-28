/* Service Worker for English for Adults PWA (Offline Study Shell) */
const CACHE_NAME = 'efa-studio-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './config.js',
  './pro-features.js',
  './studio-features.js',
  './app.js',
  './icon.svg',
  './manifest.json',
  './data/catalog.js',
  './data/placement.js',
  './data/studio-reference.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never intercept cross-origin audio TTS / VietQR / Wikipedia requests
  if (url.origin !== self.location.origin) return;

  // Stage data bundles: cache-first with background fill for fast offline study
  if (url.pathname.includes('/data/stage_')) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Core shell (HTML/JS/CSS/JSON): network-first with cache fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
