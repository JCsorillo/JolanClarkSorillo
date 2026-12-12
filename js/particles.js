/* particles.js v1.0.0 — particle assembly: a drifting halo of points flies in and forms
   a glowing ring behind the home portrait. Decorative only (aria-hidden), pauses when offscreen
   or when the tab is hidden, and stays static for reduced-motion / low-power devices. */
(() => {
  const hero = document.querySelector(".page-home .home-hero");
  const fig = hero && hero.querySelector(".home-hero-portrait");
  if (!hero || !fig) return;
  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const weak = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;
  if (weak) return;

  const cv = document.createElement("canvas");
  cv.className = "mx-particles"; cv.setAttribute("aria-hidden", "true");
  hero.insertBefore(cv, hero.firstChild);
  const ctx = cv.getContext("2d");
  if (!ctx) { cv.remove(); return; }

  const small = innerWidth < 700;
  const N = small ? 760 : 1700;
  let W = 0, H = 0, cx = 0, cy = 0, RX = 0, RY = 0, dpr = 1;
  let c1 = [66, 99, 235], c2 = [129, 140, 248], dark = false;
  let t0 = 0, raf = 0, onScreen = true, started = false;
  const mouse = { x: -9999, y: -9999 };
  const parts = [];

  const probe = (v) => {
    const i = document.createElement("i");
    i.style.cssText = "position:absolute;visibility:hidden;color:var(" + v + ")";
    hero.appendChild(i);
    const m = getComputedStyle(i).color.match(/[\d.]+/g); i.remove();
    return m ? [+m[0], +m[1], +m[2]] : null;
  };
  const colours = () => {
    c1 = probe("--accent") || c1; c2 = probe("--accent-2") || c2;
    dark = doc.getAttribute("data-theme") === "dark";
    for (const p of parts) {
      const k = p.h, r = Math.round(c1[0] + (c2[0] - c1[0]) * k), g = Math.round(c1[1] + (c2[1] - c1[1]) * k), b = Math.round(c1[2] + (c2[2] - c1[2]) * k);
      p.fill = "rgba(" + r + "," + g + "," + b + "," + p.alpha.toFixed(2) + ")";
    }
  };
  const measure = () => {
    const hr = hero.getBoundingClientRect(), fr = fig.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
    W = Math.max(1, Math.round(hr.width)); H = Math.max(1, Math.round(hr.height));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = fr.left - hr.left + fr.width / 2; cy = fr.top - hr.top + fr.height / 2;
    RX = fr.width * 0.74; RY = fr.height * 0.64;
  };
  const target = (p, now) => {
    const a = p.a + now * p.s;
    const wob = 1 + 0.07 * Math.sin(3 * a + now * 0.00035) + 0.04 * Math.sin(5 * a - now * 0.0005);
    const r = p.k * wob;
    p.tx = cx + Math.cos(a) * RX * r; p.ty = cy + Math.sin(a) * RY * r;
  };

  const init = () => {
    measure();
    for (let i = 0; i < N; i++) {
      const rnd = Math.random();
      const p = { a: Math.random() * Math.PI * 2, k: 0.9 + Math.pow(rnd, 1.8) * 0.3 + (Math.random() - 0.5) * 0.04, s: (0.00003 + Math.random() * 0.00008) * (Math.random() < 0.5 ? 1 : -1),
        z: 1 + Math.random() * 1.7, h: Math.random(), alpha: 0.5 + Math.random() * 0.5,
        x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, tx: 0, ty: 0, fill: "" };
      parts.push(p);
    }
    colours();
  };

  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const frame = (now) => {
    raf = 0;
    if (!onScreen || document.hidden) return;
    const asm = ease(Math.min(1, Math.max(0, (now - t0) / 1900)));
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
    const hr = hero.getBoundingClientRect();
    const mx = mouse.x - hr.left, my = mouse.y - hr.top;
    const stiff = 0.0025 + 0.02 * asm;
    for (const p of parts) {
      target(p, now);
      p.vx += (p.tx - p.x) * stiff; p.vy += (p.ty - p.y) * stiff;
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 9600) { const f = (1 - d2 / 9600) * 2.2, d = Math.sqrt(d2) || 1; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
      p.vx *= 0.86; p.vy *= 0.86; p.x += p.vx; p.y += p.vy;
      ctx.fillStyle = p.fill;
      ctx.fillRect(p.x, p.y, p.z, p.z);
    }
    raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && started && !reduce) raf = requestAnimationFrame(frame); };

  const staticDraw = () => {
    ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
    for (const p of parts) { target(p, 0); ctx.fillStyle = p.fill; ctx.fillRect(p.tx, p.ty, p.z, p.z); }
  };

  init();
  new ResizeObserver(() => { measure(); colours(); if (reduce) staticDraw(); }).observe(hero);
  new MutationObserver(() => { colours(); if (reduce) staticDraw(); }).observe(doc, { attributes: true, attributeFilter: ["data-theme", "data-accent"] });
  new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; if (onScreen) kick(); }, { threshold: 0 }).observe(hero);
  document.addEventListener("visibilitychange", kick);
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  }

  /* start once the loading screen (if any) has cleared, so the assembly is actually seen */
  const go = () => { started = true; t0 = performance.now(); if (reduce) staticDraw(); else kick(); };
  const begin = () => { let n = 0; const wait = () => { if (!document.getElementById("jc-loader") || n++ > 30) go(); else setTimeout(wait, 100); }; wait(); };
  if (document.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
})();
