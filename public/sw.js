const CACHE = "shah-foladi-static-v10";

const PRECACHE = [
  "/manifest.webmanifest",
  "/favicon.ico",
  "/icons/apple-touch-icon.png",
  "/icons/pwa-192x192.png",
  "/icons/pwa-512x512.png",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept the admin dashboard (auth cookies + large uploads)
  if (url.pathname.startsWith("/admin")) return;

  // Only real page navigations — do NOT treat RSC/data fetches as documents
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        return new Response(
          "<!doctype html><title>Offline</title><p>You appear to be offline. Please try again.</p>",
          { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
        );
      }),
    );
    return;
  }

  // Network-first for Next.js bundles / RSC / data
  if (
    url.pathname.startsWith("/_next/") ||
    url.searchParams.has("_rsc") ||
    request.headers.get("rsc") === "1" ||
    request.headers.get("next-router-prefetch") === "1"
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && url.pathname.startsWith("/_next/static/")) {
            const clone = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request).then((c) => c || Response.error())),
    );
    return;
  }

  // Network-first for CMS media / brand (avoid stale gallery after admin edits)
  if (
    url.pathname.startsWith("/media/") ||
    url.pathname.startsWith("/brand/") ||
    /\.(png|jpe?g|webp|gif|avif)$/i.test(url.pathname)
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && (url.pathname.startsWith("/icons/") || url.pathname === "/favicon.ico")) {
            const clone = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request).then((c) => c || Response.error())),
    );
    return;
  }

  // Cache-first for fonts / small static icons only
  if (/\.(ico|svg|woff2?)$/i.test(url.pathname) || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request)
            .then((response) => {
              if (response.ok) {
                const clone = response.clone();
                caches.open(CACHE).then((cache) => cache.put(request, clone));
              }
              return response;
            })
            .catch(() => caches.match(request).then((c) => c || Response.error())),
      ),
    );
    return;
  }

  // Default: network only — always resolve so FetchEvent never rejects
  event.respondWith(fetch(request).catch(() => Response.error()));
});
