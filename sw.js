/* Service Worker for English for Adults PWA (Offline Study Shell) */
const CACHE_NAME = 'efa-studio-v7';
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
  './data/studio-reference.js',
  './data/fundamentals-ref.js',
  './data/visual-pack.js',
  './data/listening-pack.js'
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
  // Never intercept cross-origin audio TTS / VietQR requests
  if (url.origin !== self.location.origin) return;

  // Network-first with cache fallback for ALL app assets and stage data bundles
  // so mobile/Safari users always receive fresh updates immediately.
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
