/* sw.js v5.1.0 — lets the site install as an app and open offline.
   Network-first for pages, styles, scripts and data so updates show up right away;
   the cache is only a fallback when the visitor is offline. Music and video are never cached. */
const CACHE = "jcs-v5.3.0";
const CORE = ["/", "/about/", "/portfolio/", "/resume/", "/contact/", "/shop/", "/entertainment/", "/cics/", "/nisu/", "/game/", "/legal/", "/privacy/", "/css/modern.css", "/js/modern.js", "/js/boot.js", "/js/loader.js", "/css/loader.css", "/img/personal-gear/fishing-gallery-sprite.avif", "/img/personal-gear/kawasaki-racket-01.svg", "/img/personal-gear/kawasaki-racket-02.svg", "/img/personal-gear/kawasaki-racket-03.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\.(mp3|mp4|webm|m4a|wav)$/i.test(url.pathname) || req.headers.has("range")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("/") : Response.error()))
      )
  );
});
