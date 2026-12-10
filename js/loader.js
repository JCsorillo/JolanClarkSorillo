/* loader.js v1.0.0 — page-transition loading screen + link prefetch.
   Shows only when it helps: the very first page of a visit (short intro), and when a
   click on an internal link takes longer than ~150ms. Never blocks if JS fails; always
   gives up after a few seconds. Respects prefers-reduced-motion. */
(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const S = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* ignore */ } }, del(k) { try { sessionStorage.removeItem(k); } catch { /* ignore */ } } };
  let ov = null, shownAt = 0, hideTimer = 0;

  const build = () => {
    const o = d.createElement("div");
    o.id = "jc-loader"; o.setAttribute("aria-hidden", "true");
    o.innerHTML = '<div class="jcl-half jcl-top"></div><div class="jcl-half jcl-bot"></div>' +
      '<div class="jcl-core"><div class="jcl-ring"></div><div class="jcl-mark"><span>J</span><span>C</span></div>' +
      '<p class="jcl-name">Jolan Clark A. Sorillo</p><div class="jcl-bar"><i></i></div></div>';
    return o;
  };
  const show = () => { if (ov) return; ov = build(); shownAt = Date.now(); root.appendChild(ov); };
  const hide = (minMs) => {
    if (!ov) return;
    const wait = Math.max(0, minMs - (Date.now() - shownAt));
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      const o = ov; if (!o) return;
      o.classList.add("jcl-out");
      setTimeout(() => { o.remove(); if (ov === o) ov = null; }, reduce ? 250 : 750);
    }, wait);
  };

  /* ---- arriving on a page ---- */
  const cameByClick = S.get("jc-nav") === "1"; S.del("jc-nav");
  const firstOfVisit = S.get("jc-intro") !== "1"; S.set("jc-intro", "1");
  const isHome = /(^|\/)(index\.html)?$/.test(location.pathname);
  if (cameByClick || (firstOfVisit && isHome)) {
    show();
    if (cameByClick) ov.classList.add("jcl-quick");
    const min = cameByClick ? 280 : 1100;
    const done = () => hide(min);
    if (d.readyState === "complete") done(); else addEventListener("load", done, { once: true });
    setTimeout(done, 3500); // never trap the visitor
  }
  addEventListener("pageshow", (e) => { if (e.persisted && ov) hide(0); });

  /* ---- leaving a page ---- */
  const internal = (a) => {
    if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download")) return false;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return false;
    if (u.pathname === location.pathname && u.search === location.search) return false; // hash / same page
    return /(\/|\.html)$/.test(u.pathname);
  };
  d.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a");
    if (!internal(a)) return;
    S.set("jc-nav", "1");
    setTimeout(() => { if (!ov) { show(); ov.classList.add("jcl-in"); } }, 150);
  });

  /* ---- prefetch on intent: makes the next page feel instant ---- */
  const seen = new Set();
  const prefetch = (e) => {
    const a = e.target.closest && e.target.closest("a");
    if (!internal(a) || seen.has(a.href)) return;
    seen.add(a.href);
    const l = d.createElement("link"); l.rel = "prefetch"; l.href = a.href; d.head.appendChild(l);
  };
  d.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") prefetch(e); }, { passive: true });
  d.addEventListener("touchstart", prefetch, { passive: true });
})();
