const CACHE = "ez-weather-v36";
const SHELL = [
  "./",
  "index.html",
  "css/styles.css",
  "js/i18n.js",
  "js/conditions.js",
  "js/live.js",
  "js/street.js",
  "js/photos.js",
  "js/particles.js",
  "js/countries.js", "js/weather.js",
  "js/panels.js",
  "js/app.js",
  "ez-apps-card.js",
  "manifest.webmanifest", "privacy.html",
  "icons/icon-192.png", "assets/donate-button.png",
  "icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Never cache live weather/location data — always go to the network.
  const isLiveData = /open-meteo\.com|api\.weather\.gov|bigdatacloud\.net|ipapi\.co|geocoding-api/.test(url.hostname + url.pathname);
  if (isLiveData) return;

  if (url.origin !== location.origin) return;

  if (/\/assets\/(backgrounds|thumbs)\//.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;
        const resp = await fetch(event.request);
        if (resp.ok) cache.put(event.request, resp.clone());
        return resp;
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
