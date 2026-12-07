/* MAQDOOM'S Big Mall: offline page only (WEBSITE.md 5.4, "Offline page").
 * Pages always come from the network as before; only when a page can't be reached at all (no
 * signal) is the small "You're offline" page shown. Nothing else is cached. To switch it off,
 * replace this file with one that calls self.registration.unregister() and deploy. */
const CACHE = "mbm-offline-v1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(OFFLINE, { cache: "reload" }))));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("mbm-") && k !== CACHE).map((k) => caches.delete(k)));
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return; // pictures, data and scripts: untouched
  event.respondWith(
    (async () => {
      try {
        const early = await event.preloadResponse;
        if (early) return early;
        return await fetch(event.request);
      } catch {
        return (await caches.match(OFFLINE)) || Response.error();
      }
    })(),
  );
});
