
const CACHE_NAME = "ostayar-offline-v10";

const FILES_TO_CACHE = [
  "/Ali1/",
  "/Ali1/index.html",
  "/Ali1/manifest.json",
  "/Ali1/192.png",
  "/Ali1/512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES_TO_CACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        if (response && response.ok &&
            new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache =>
            cache.put(event.request, copy)
          );
        }
        return response;
      }).catch(() => {
        if (event.request.mode === "navigate") {
          return caches.match("/Ali1/index.html");
        }
        return new Response("", { status: 503 });
      });
    })
  );
});
