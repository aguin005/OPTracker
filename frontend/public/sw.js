// Service worker: once the tracker has been opened, it keeps opening and
// working with no connection, which matters most for the home screen app.
//
// - The page itself: network first, so a new version shows up whenever
//   you're online, with the copy saved last time as the offline fallback.
// - Built files in assets/ (code, styles and fonts): their names
//   include a hash of their contents, so a saved copy is always right. The
//   build lists them all in precache.json. Each time a page is saved, files
//   missing from the cache are added and ones no longer listed are cleared.
// - Icons and the manifest: answered from the saved copy when there is one,
//   and refreshed in the background.

// v4: the Jolly Roger redesign, with new icons.
const APP_CACHE = "op-tracker-app-v4";
const SHELL = new URL("./", self.registration.scope).href;
const EXTRAS = ["manifest.webmanifest", "icon.svg", "favicon.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png"];

// Some servers mark every file as varying by who asked for it. These are the
// same for everyone, so a saved copy always counts as a match.
const findSaved = (request) => caches.match(request, { ignoreVary: true });

async function saveAssets() {
  const response = await fetch(new URL("precache.json", SHELL), { cache: "no-cache" });
  if (!response.ok) return;
  const listed = new Set((await response.json()).map((name) => new URL(name, SHELL).href));
  const cache = await caches.open(APP_CACHE);
  const saved = new Set();
  for (const { url } of await cache.keys()) {
    if (!new URL(url).pathname.includes("/assets/")) continue;
    if (listed.has(url)) saved.add(url);
    else await cache.delete(url);
  }
  // One failed download shouldn't lose the rest, it's picked up next time.
  await Promise.all([...listed].filter((url) => !saved.has(url)).map((url) => cache.add(url).catch(() => {})));
}

async function saveShell(response) {
  await (await caches.open(APP_CACHE)).put(SHELL, response);
  await saveAssets();
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const response = await fetch(SHELL, { cache: "no-cache" });
        if (response.ok) {
          await saveShell(response);
          await (await caches.open(APP_CACHE)).addAll(EXTRAS.map((name) => new URL(name, SHELL).href));
        }
      } catch {
        // No connection right now: files get saved as they're used instead.
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Other apps share this address and its caches, so only clear our own.
      for (const key of await caches.keys()) {
        if (key.startsWith("op-tracker-") && key !== APP_CACHE) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

async function networkFirst(event) {
  try {
    const response = await fetch(event.request);
    if (response.ok) event.waitUntil(saveShell(response.clone()).catch(() => {}));
    return response;
  } catch (err) {
    const saved = await findSaved(SHELL);
    if (saved) return saved;
    throw err;
  }
}

async function cacheFirst(request) {
  const saved = await findSaved(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await (await caches.open(APP_CACHE)).put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(event) {
  const saved = await findSaved(event.request);
  const refresh = fetch(event.request).then(async (response) => {
    if (response.ok) await (await caches.open(APP_CACHE)).put(event.request, response.clone());
    return response;
  });
  if (saved) {
    event.waitUntil(refresh.catch(() => {}));
    return saved;
  }
  return refresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") event.respondWith(networkFirst(event));
  else event.respondWith(url.pathname.includes("/assets/") ? cacheFirst(request) : staleWhileRevalidate(event));
});
