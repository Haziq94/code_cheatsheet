// Keeps the published app on the device so it opens offline. build.mjs fills in the two values below.
// They change when any file changes, and the browser then installs the new version by itself.
const CACHE = "cheatsheet-/*HASH*/";
const FILES = [/*FILES*/];

addEventListener("install", (event) => {
  skipWaiting();
  const requests = FILES.map((url) => new Request(url, { cache: "reload" }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((name) => name !== CACHE);
    await Promise.all(old.map((name) => caches.delete(name)));
    await clients.claim();
  })());
});

addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== "GET" || origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(request.mode === "navigate" ? "/" : pathname)) ?? fetch(request);
  })());
});
