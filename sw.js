/* sw.js v5.3.4 — lets the site install as an app and open offline.
   Network-first for pages, styles, scripts and data so updates show up right away;
   the cache is only a fallback when the visitor is offline. Music and video are never cached. */
const CACHE = "jcs-v13.8.0";
const CORE = ["/", "/about/", "/portfolio/", "/resume/", "/contact/", "/shop/", "/img/shop-logo.svg?v=2.0.0", "/img/shop-share-preview.svg?v=2.0.0", "/entertainment/", "/cics/", "/nisu/", "/game/", "/legal/", "/privacy/", "/css/modern.css", "/js/modern.js", "/js/boot.js?v=8.6.1", "/js/main.js?v=11.3.5", "/js/community.js?v=5.8.2", "/js/modern.js?v=5.8.1", "/js/showcase.js?v=5.8.2", "/js/shop.js?v=10.3.2", "/js/shop.js?v=10.2.1", "/js/shop-reviews.js?v=1.1.0", "/js/admin-shop.js?v=10.4.0", "/js/admin-pos.js?v=2.0.0", "/js/admin-motion.js?v=5.9.0", "/js/admin.js?v=5.12.0", "/css/shop.css?v=5.10.0", "/css/admin-ui.css?v=7.17.1", "/js/microinteractions.js?v=1.0.5", "/js/init-microinteractions.js?v=1.0.1", "/css/microinteractions.css?v=1.0.7", "/js/loader.js", "/css/loader.css", "/css/palettes.css?v=13.6.0", "/css/page-identities.css?v=2.1.0", "/css/lamp-theme.css?v=5.10.1", "/css/showcase.css?v=5.8.1", "/css/conversion.css?v=1.0.0", "/css/music.css?v=1.0.5", "/js/music.js?v=5.9.0", "/js/page-index.js?v=5.9.1", "/css/theme.css?v=5.11.0", "/css/overhaul.css", "/css/studio.css?v=1.1.0", "/css/clean-ui.css?v=1.0.1", "/js/theme.js?v=13.0.0"];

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

  // Force fresh CSS/JS from the network after a release even when an older
  // versioned URL is still present in a cached HTML document.
  const fetchRequest = /\.(css|js)$/i.test(url.pathname) ? new Request(req, { cache: "reload" }) : req;
  event.respondWith(
    fetch(fetchRequest)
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
