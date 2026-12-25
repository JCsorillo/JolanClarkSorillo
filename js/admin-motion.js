/* Admin motion v1.0.0 — stretchy sidebar pill + blur cross-fade between views.
   The pill is one accent layer clipped with clip-path: the leading edge races ahead (0.36s, power3.out)
   while the trailing edge catches up (0.55s, power3.inOut), so it stretches between items like liquid. */
(() => {
  "use strict";
  const nav = document.querySelector(".side-nav");
  const app = document.getElementById("adm-app");
  if (!nav || !app) return;
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- tiny tween engine (no dependencies) ---------- */
  const easeOut3 = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const tweens = new Set();
  let raf = 0;
  const tick = (now) => {
    raf = 0;
    tweens.forEach((tw) => {
      const p = Math.min(1, (now - tw.start) / tw.dur);
      tw.obj[tw.key] = tw.from + (tw.to - tw.from) * tw.ease(p);
      if (p >= 1) tweens.delete(tw);
    });
    paint();
    if (tweens.size) raf = requestAnimationFrame(tick);
  };
  const tween = (obj, key, to, dur, ease) => {
    tweens.forEach((tw) => { if (tw.obj === obj && tw.key === key) tweens.delete(tw); });
    tweens.add({ obj, key, from: obj[key], to, dur: dur * 1000, ease, start: performance.now() });
    if (!raf) raf = requestAnimationFrame(tick);
  };

  /* ---------- the pill ---------- */
  const st = { t: 0, r: 0, b: 0, l: 0, ready: false };
  let pill = null;
  const links = () => [...nav.querySelectorAll(":scope > a[data-nav]")];
  const buildPill = () => {
    if (!pill) { pill = document.createElement("div"); pill.className = "side-pill"; pill.setAttribute("aria-hidden", "true"); nav.append(pill); }
    pill.replaceChildren();
    nav.querySelectorAll(":scope > a").forEach((a) => {
      const c = a.cloneNode(true);
      c.removeAttribute("href"); c.removeAttribute("id"); c.tabIndex = -1; c.classList.remove("on");
      c.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      pill.append(c);
    });
    nav.classList.add("has-pill");
  };
  const radius = () => parseFloat(getComputedStyle(nav.querySelector(":scope > a")).borderTopLeftRadius) || 12;
  function paint() {
    if (!pill) return;
    pill.style.clipPath = `inset(${st.t}px ${st.r}px ${st.b}px ${st.l}px round ${radius()}px)`;
  }
  const edgesFor = (a) => {
    const W = nav.offsetWidth, H = nav.offsetHeight;
    return { l: a.offsetLeft, r: W - a.offsetLeft - a.offsetWidth, t: a.offsetTop, b: H - a.offsetTop - a.offsetHeight };
  };
  let current = null;
  function slidePill(a, animate) {
    if (!pill || !nav.offsetWidth) return;
    const to = edgesFor(a);
    if (!animate || !st.ready || reduce()) {
      tweens.clear(); Object.assign(st, to, { ready: true }); paint(); pill.classList.add("is-on"); return;
    }
    const fwd = to.t > st.t;
    const [lead, trail] = fwd ? ["b", "t"] : ["t", "b"];
    tween(st, lead, to[lead], 0.36, easeOut3);
    tween(st, trail, to[trail], 0.55, easeInOut3);
    tween(st, "l", to.l, 0.36, easeOut3);
    tween(st, "r", to.r, 0.36, easeOut3);
  }

  /* ---------- views with a blur cross-fade ---------- */
  const names = ["overview", "reviews", "shop", "pos", "inventory", "sales"];
  const sec = (n) => document.getElementById("adm-sec-" + n);
  let view = null, token = 0;
  const anim = (el, frames, opts) => (reduce() ? { finished: Promise.resolve(), cancel() {} } : el.animate(frames, opts));
  async function show(name, animate = true) {
    if (!names.includes(name) || name === view) return;
    const myToken = ++token;
    const out = view && sec(view), inn = sec(name);
    view = name;
    document.querySelectorAll("[data-nav]").forEach((x) => x.classList.toggle("on", x.dataset.nav === name));
    const a = links().find((x) => x.dataset.nav === name);
    if (a) { current = a; slidePill(a, animate); }
    if (!animate || !out) { names.forEach((n) => sec(n)?.classList.toggle("adm-view-off", n !== name)); return; }
    out.getAnimations().forEach((x) => x.cancel());
    const leaving = anim(out, [{ opacity: 1, filter: "blur(0px)", transform: "translateY(0)" }, { opacity: 0, filter: "blur(10px)", transform: "translateY(-6px)" }], { duration: 200, easing: "cubic-bezier(.4,0,.8,.4)", fill: "forwards" });
    try { await leaving.finished; } catch { /* cancelled */ }
    if (myToken !== token) return;
    names.forEach((n) => sec(n)?.classList.toggle("adm-view-off", n !== name));
    out.getAnimations().forEach((x) => x.cancel());
    window.scrollTo({ top: 0 });
    inn.getAnimations().forEach((x) => x.cancel());
    anim(inn, [{ opacity: 0, filter: "blur(12px)", transform: "translateY(12px)" }, { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" }], { duration: 460, easing: "cubic-bezier(.22,.9,.3,1)" });
  }
  const fromHash = () => (location.hash.match(/^#adm-sec-(\w+)$/) || [])[1];

  /* ---------- wire up ---------- */
  buildPill();
  document.querySelectorAll("[data-nav]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    try { history.replaceState(null, "", "#adm-sec-" + a.dataset.nav); } catch { /* ignore */ }
    show(a.dataset.nav);
  }));
  window.addEventListener("hashchange", () => { const n = fromHash(); if (n) show(n); });
  show(fromHash() || "overview", false);

  // keep the pill glued to its item when the nav changes size or content (badge count, fonts, resize)
  const resnap = () => { if (current) slidePill(current, false); };
  new ResizeObserver(resnap).observe(nav);
  let rebuilding = false;
  new MutationObserver((muts) => {
    if (rebuilding || muts.every((m) => pill && pill.contains(m.target))) return;
    rebuilding = true; buildPill(); resnap(); setTimeout(() => { rebuilding = false; }, 0);
  }).observe(nav, { childList: true, subtree: true, characterData: true });
  // re-measure when the dashboard is revealed after unlock
  new MutationObserver(resnap).observe(app, { attributes: true, attributeFilter: ["hidden", "class"] });
  if (document.fonts?.ready) document.fonts.ready.then(resnap);
})();
