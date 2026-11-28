// v3 : l'activation supprime l'ancien cache (CSS de dev périmé qui masquait des classes)
const CACHE_NAME = "moliere99-v3";

// Assets to cache on install
const PRECACHE_URLS = [
  "/",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/manifest.json",
];

// Install: precache shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)),
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)),
        ),
      ),
  );
  self.clients.claim();
});

// Fetch: network-first for pages, cache-first for static assets
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Skip non-GET and cross-origin
  if (event.request.method !== "GET") return;
  if (url.origin !== self.location.origin) return;

  // Cache-first seulement pour ce qui ne change jamais à la même adresse :
  // les fichiers hachés du build (/_astro/) et les icônes. En dev, /src/... change à chaque modification.
  if (url.pathname.startsWith("/_astro/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        return (
          cached ||
          fetch(event.request).then((res) => {
            // Une erreur mise en cache serait resservie pour toujours
            if (res.ok) {
              const clone = res.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(event.request, clone));
            }
            return res;
          })
        );
      }),
    );
    return;
  }

  // Pages → network-first, fallback on the precached shell only:
  // les pages contiennent le nom du joueur connecté, on ne les stocke pas
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request)),
  );
});
