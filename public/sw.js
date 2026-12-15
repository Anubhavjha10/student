/* eslint-disable no-restricted-globals */
/**
 * DualEdge Careers Student Portal Service Worker
 *
 * Security & Caching Policy:
 * - NEVER cache /api/* routes, POST/PUT/PATCH/DELETE requests, auth tokens,
 *   student records, test answers, or cross-origin Firebase/backend requests.
 * - NEVER cache HTML page responses for authenticated or dynamic routes so
 *   one student's session/data can never be exposed to another.
 * - Precache only public static shell assets & the /offline fallback page.
 */

const CACHE_VERSION = "dec-portal-v2";
const STATIC_CACHE = `${CACHE_VERSION}-static`;

const PRECACHE_URLS = [
  "/offline",
  "/DEC-logo.png",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then(async (cache) => {
        await Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" }))
          )
        );
        // Also precache /_next/static/* chunks & stylesheets referenced by /offline HTML
        // so the Next.js /offline fallback page hydrates cleanly without any network access.
        try {
          const offlineRes = await cache.match("/offline", { ignoreVary: true });
          if (offlineRes) {
            const html = await offlineRes.clone().text();
            const assetMatches = html.match(/\/_next\/static\/[^"'\s<>\\)]+/g) || [];
            const uniqueAssets = [...new Set(assetMatches)];
            if (uniqueAssets.length > 0) {
              await Promise.allSettled(
                uniqueAssets.map((assetUrl) =>
                  cache.add(new Request(assetUrl, { cache: "reload" }))
                )
              );
            }
          }
        } catch {
          // Non-fatal: inline fallback HTML still protects offline navigations.
        }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function isSafeStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/images/") ||
    pathname === "/DEC-logo.png" ||
    pathname === "/icon.png" ||
    pathname === "/manifest.webmanifest"
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Never intercept non-GET requests (mutations, logins, test submissions)
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never intercept cross-origin requests (Firebase, Razorpay, external APIs)
  if (url.origin !== self.location.origin) return;

  // Never intercept or cache API endpoints
  if (url.pathname.startsWith("/api/")) return;

  // Navigation requests: Network-only with cached /offline fallback.
  // Never serve stale cached portal HTML across sessions.
  if (
    request.mode === "navigate" ||
    (request.headers.get("accept") || "").includes("text/html")
  ) {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cachedOffline = await cache.match("/offline", { ignoreVary: true });
        if (cachedOffline) {
          return cachedOffline;
        }
        return new Response(
          "<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Offline | DualEdge Careers</title></head><body style='font-family:system-ui,sans-serif;background:#020C1E;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center'><div><h1>You are offline</h1><p>Please check your internet connection and reload.</p></div></body></html>",
          {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          }
        );
      })
    );
    return;
  }

  // Immutable / public static assets: Cache-first for /_next/static,
  // stale-while-revalidate for public icons/images.
  if (isSafeStaticAsset(url.pathname)) {
    if (url.pathname.startsWith("/_next/static/")) {
      event.respondWith(
        caches.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((response) => {
            if (response && response.ok && response.type === "basic") {
              const copy = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          });
        })
      );
      return;
    }

    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === "basic") {
              const copy = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
});
