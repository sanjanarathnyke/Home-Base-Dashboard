const CACHE_NAME = 'homebase-offline-v1';
const OFFLINE_URL = '/offline.html';

// Install: pre-cache the offline page immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([OFFLINE_URL]);
    })
  );
  // Take over immediately without waiting for old SW to retire
  self.skipWaiting();
});

// Activate: clean up old caches and take control immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: intercept all navigation requests
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Only handle navigation requests (page loads, not API/assets)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => {
        // Server is unreachable — serve the cached offline page
        return caches.match(OFFLINE_URL).then((cached) => {
          return (
            cached ||
            new Response('<h1>Offline</h1>', {
              headers: { 'Content-Type': 'text/html' },
            })
          );
        });
      })
    );
    return;
  }

  // For same-origin requests (assets, etc): network first, fallback to cache
  if (request.url.startsWith(self.location.origin)) {
    event.respondWith(
      fetch(request).catch(() => caches.match(request))
    );
  }
});
