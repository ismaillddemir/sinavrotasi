'use strict';

const APP_VERSION = 'pwa-08-18i.1';
const SHELL_CACHE = 'sr-shell-' + APP_VERSION;
const MEDIA_CACHE = 'sr-media-v1';
const MAX_MEDIA_ITEMS = 250;

// Only core app shell and metadata/bank scripts (~3 MB).
// Never precache the ~300 MB dist/q or dist/pages WebP archive on install.
const SHELL_ASSETS = [
  './',
  './index.html',
  './app.webmanifest',
  './icon.png',
  './small.png',
  './style.css',
  './rota/home.css',
  './rota/soru.css',
  './rota/iller.css',
  './rota/sonuc.css',
  './rota/Manrope_700Bold.ttf',
  './rota/cities.webp',
  './rota/ikon.webp',
  './rota/kalem.webp',
  './rota/map.webp',
  './rota/vadi.webp',
  './art.js',
  './bank.js',
  './solutions.js',
  './teacher-edits.js',
  './teacher-apply.js',
  './provinces.js',
  './route.js',
  './fun.js',
  './journey.js',
  './play.js',
  './storage.js',
  './pages.js',
  './teacher-pages.js',
  './reader.js',
  './sketch.js',
  './access.js',
  './membership.js',
  './pwa.js',
  './app.js'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(
      SHELL_ASSETS.map(asset =>
        cache.add(new Request(asset, { cache: 'reload' })).catch(() => null)
      )
    );
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(k => k.startsWith('sr-shell-') && k !== SHELL_CACHE)
        .map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

async function pruneMediaCache(cache) {
  const keys = await cache.keys();
  const excess = keys.length - MAX_MEDIA_ITEMS;
  if (excess <= 0) return;
  for (let i = 0; i < excess; i++) {
    await cache.delete(keys[i]);
  }
}

async function handleMediaRequest(request) {
  const cache = await caches.open(MEDIA_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok && response.type === 'basic') {
    await cache.put(request, response.clone());
    await pruneMediaCache(cache);
  }
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === 'basic') {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const fallback = await cache.match('./index.html');
      if (fallback) return fallback;
    }
    throw err;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then(async response => {
      if (response && response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => null);
  return cached || (await networkPromise);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache future membership/auth/API endpoints in the service worker.
  if (url.pathname.includes('/api/') || url.pathname.includes('/auth/')) {
    return;
  }

  // Question and booklet page WebPs are cached lazily on demand with a bounded cap.
  if (/\/(q|pages)\/[^/]+\.webp$/i.test(url.pathname)) {
    event.respondWith(handleMediaRequest(request));
    return;
  }

  // HTML navigation and teacher-managed files use Network-First for fresh updates.
  if (
    request.mode === 'navigate' ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/teacher-edits.js') ||
    url.pathname.endsWith('/teacher-pages.js')
  ) {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});

self.addEventListener('message', event => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'CLEAR_MEDIA_CACHE') {
    event.waitUntil((async () => {
      await caches.delete(MEDIA_CACHE);
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ ok: true });
      }
    })());
    return;
  }

  if (data.type === 'GET_CACHE_STATS') {
    event.waitUntil((async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      const mediaCache = await caches.open(MEDIA_CACHE);
      const [shellKeys, mediaKeys] = await Promise.all([shellCache.keys(), mediaCache.keys()]);
      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({
          version: APP_VERSION,
          shellCount: shellKeys.length,
          mediaCount: mediaKeys.length,
          maxMediaItems: MAX_MEDIA_ITEMS
        });
      }
    })());
  }
});
