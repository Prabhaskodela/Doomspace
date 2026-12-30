// Doomspace service worker.
const CACHE_NAME = "doomspace-shell-v26";
const APP_SHELL = new URL("./", self.location.href).href;
const SHELL_ASSETS = ["index.html", "app.css?v=20261230-global-dock-v2", "premium.css?v=20261230-brown-chat-background-hover-v30", "app.js?v=20261230-graphite-glass-neutral-v20", "config.js", "gemini.js", "backup.js", "pet.js", "spirit-ai.js", "study-hub.js", "manifest.json", "favicon.svg", "vendor/supabase-2.117.3.min.js"];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    try { await cache.add(new Request(APP_SHELL, { cache: "reload" })); } catch {}
    await Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(new Request(new URL(asset, self.location.href), { cache: "reload" }))));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // Remove old app caches so stale pages from either former entry point cannot take over.
    const oldCaches = (await caches.keys())
      .filter((name) => /^(?:spirit|spirithub|doomspace)-shell-/.test(name) && name !== CACHE_NAME);
    await Promise.all(oldCaches.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  const url = new URL(request.url);
  const appRoot = new URL("./", self.location.href).pathname;
  if (!url.pathname.startsWith(appRoot)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === "navigate") {
        return (await cache.match(APP_SHELL)) || Response.error();
      }
      return Response.error();
    }
  })());
});
