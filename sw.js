/**
 * Nihongo Dojo Service Worker (GitHub Pages Subpath-Safe PWA)
 * - Precaches core app shell via relative paths
 * - Network-First with Cache Fallback for HTML, ES Modules (.js), CSS, manifest, & ./data/*.json
 *   (ensures GitHub Pages updates deploy immediately online while still working 100% offline!)
 * - Cache-First for static media/icons/fonts & KanjiVG SVGs
 */
const CACHE_NAME = 'nihongo-dojo-cache-v9';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './assets/favicon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './src/main.js',
  './src/core/uiPrimitives.js',
  './src/styles/tokens.css?v=9',
  './src/styles/layout.css?v=9',
  './src/styles/components.css?v=9'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin && url.hostname !== 'raw.githubusercontent.com') {
    return;
  }

  const isNetworkFirst =
    req.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css') ||
    url.pathname.endsWith('manifest.json') ||
    url.pathname.includes('/data/');

  if (isNetworkFirst) {
    const netFetch = req.mode === 'navigate'
      ? fetch(req.url, { cache: 'no-cache' })
      : fetch(req.url, { cache: 'no-cache' });
    event.respondWith(
      netFetch
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
    );
    return;
  }

  // Cache-First for static icons, images, & KanjiVG SVGs
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
