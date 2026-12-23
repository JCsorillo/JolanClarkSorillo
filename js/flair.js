/* flair.js v1.0.0 — interactive layer: scroll progress, staggered reveals, cursor spotlight on cards,
   living dot-grid in the hero. All of it switches off for reduced-motion visitors. */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;

// 1. Scroll progress bar
const bar = document.createElement("div");
bar.className = "fx-progress";
bar.setAttribute("aria-hidden", "true");
document.body.append(bar);
let tick = false;
addEventListener("scroll", () => {
  if (tick) return;
  tick = true;
  requestAnimationFrame(() => {
    const h = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    tick = false;
  });
}, { passive: true });

if (!reduce) {
  // 2. Staggered scroll reveal (only for things that start below the fold)
  const sel = ".section-heading, .glass-card, [class*='-card'], .mx-glance-item, .faq-item, details.faq, .product-card, .shop-card";
  const items = [...document.querySelectorAll(`main ${sel.split(",").join(", main ")}`)]
    .filter((el) => !el.closest("[data-no-fx], .home-contact, .cookie-consent-banner") && el.getBoundingClientRect().top > innerHeight * 0.92);
  if (items.length && "IntersectionObserver" in window) {
    root.classList.add("fx-on");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("fx-item"));
        el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 6) * 70}ms`;
        el.classList.add("fx-in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach((el) => { el.classList.add("fx-item"); io.observe(el); });
    setTimeout(() => items.forEach((el) => el.classList.add("fx-in")), 6000); // safety net
  }

  // 3. Cursor spotlight on cards
  if (matchMedia("(hover: hover)").matches) {
    addEventListener("pointermove", (e) => {
      const card = e.target.closest?.(".glass-card, [class*='-card']");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--fx-x", `${e.clientX - r.left}px`);
      card.style.setProperty("--fx-y", `${e.clientY - r.top}px`);
      card.classList.add("fx-spot");
    }, { passive: true });
  }

  // 4. Dot grid in the hero that bends away from the pointer
  const hero = document.querySelector(".home-hero");
  if (hero) {
    const cv = document.createElement("canvas");
    cv.className = "fx-dots";
    cv.setAttribute("aria-hidden", "true");
    hero.prepend(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, mx = -999, my = -999, run = true;
    const gap = 26;
    const size = () => { const r = hero.getBoundingClientRect(); W = cv.width = r.width; H = cv.height = r.height; };
    size();
    addEventListener("resize", size);
    hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener("pointerleave", () => { mx = my = -999; });
    new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) draw(); }).observe(hero);
    function draw() {
      if (!run) return;
      const col = getComputedStyle(root).getPropertyValue("--accent").trim() || "#219ebc";
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = col;
      for (let x = gap / 2; x < W; x += gap) for (let y = gap / 2; y < H; y += gap) {
        const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy), f = Math.max(0, 1 - d / 150);
        ctx.globalAlpha = 0.16 + f * 0.7;
        ctx.beginPath();
        ctx.arc(x + (dx / (d || 1)) * f * 12, y + (dy / (d || 1)) * f * 12, 1.2 + f * 2.2, 0, 6.283);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }
}


/* v1.1.0 signature motion (Awwwards critic: creativity): hero headline word reveal + cursor ring on desktop */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  const h1 = document.querySelector(".page-home h1#home-title, .page-home .home-hero h1");
  if (h1 && !h1.dataset.fxWords) {
    h1.dataset.fxWords = "1";
    const label = h1.textContent.trim();
    h1.setAttribute("aria-label", label);
    const words = label.split(/\s+/);
    h1.innerHTML = words.map((w, i) => '<span class="fx-word" aria-hidden="true"><span style="--i:' + i + '">' + w.replace(/[<>&]/g, "") + "</span></span>").join(" ");
  }
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const ring = document.createElement("div");
  ring.className = "fx-cursor";
  ring.setAttribute("aria-hidden", "true");
  document.body.append(ring);
  let x = -100, y = -100, tx = -100, ty = -100, on = false;
  addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; if (!on) { on = true; x = tx; y = ty; ring.classList.add("is-on"); tick(); } });
  document.addEventListener("pointerleave", () => ring.classList.remove("is-on"));
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest ? e.target.closest("a, button, summary, input, textarea, select, [role=button], .project-carousel-card") : null;
    ring.classList.toggle("is-link", !!t);
  });
  function tick() { x += (tx - x) * 0.18; y += (ty - y) * 0.18; ring.style.transform = "translate3d(" + (x - 18) + "px," + (y - 18) + "px,0)"; requestAnimationFrame(tick); }
})();
