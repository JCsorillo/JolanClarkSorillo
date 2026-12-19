/* Navigation helper v1.3.0 — internal prefetch and a non-blocking progress rail. */
(() => {
  const seen = new Set();
  let progress = null;
  let finishTimer = 0;
  const getProgress = () => {
    if (progress) return progress;
    progress = document.createElement("div");
    progress.id = "jcl-topbar";
    progress.setAttribute("aria-hidden", "true");
    document.body.append(progress);
    return progress;
  };
  const internal = (anchor) => {
    if (!anchor || !anchor.href || anchor.target === "_blank" || anchor.hasAttribute("download") || anchor.hasAttribute("data-no-progress")) return false;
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
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest?.("a");
    if (!internal(anchor)) return;
    const bar = getProgress();
    clearTimeout(finishTimer);
    bar.classList.remove("on");
    void bar.offsetWidth;
    bar.classList.add("on");
  });
  window.addEventListener("pageshow", () => {
    if (!progress) return;
    progress.classList.remove("on");
    clearTimeout(finishTimer);
    finishTimer = window.setTimeout(() => {
      progress?.remove();
      progress = null;
    }, 180);
  });
})();