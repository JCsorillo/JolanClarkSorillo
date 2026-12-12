/* Navigation helper v1.2.1 — no blocking loader or page-transition curtain.
   Keep internal-link intent prefetching so navigation remains responsive. */
(() => {
  const seen = new Set();
  const internal = (anchor) => {
    if (!anchor || !anchor.href || anchor.target === "_blank" || anchor.hasAttribute("download")) return false;
    try {
      const url = new URL(anchor.href, location.href);
      return url.origin === location.origin &&
        !(url.pathname === location.pathname && url.search === location.search) &&
        (url.pathname.endsWith("/") || url.pathname.endsWith(".html"));
    } catch { return false; }
  };
  const prefetch = (event) => {
    const anchor = event.target.closest?.("a");
    if (!internal(anchor) || seen.has(anchor.href)) return;
    seen.add(anchor.href);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = anchor.href;
    document.head.append(link);
  };
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType === "mouse") prefetch(event);
  }, { passive: true });
  document.addEventListener("touchstart", prefetch, { passive: true });
})();
