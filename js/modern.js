/* modern.js v4.14.2 — motion + mobile polish. Safe to fail: nothing here is required for content. */
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const parallax = !reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const doc = document.documentElement;

  /* 1. Scroll progress bar + aurora parallax (one rAF-throttled listener) */
  const bar = document.createElement("div");
  bar.className = "mx-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = doc.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      doc.style.setProperty("--mx-progress", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
      if (parallax) doc.style.setProperty("--mx-py", `${Math.round(y * -0.08)}px`);
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* 3. Staggered reveal for anything that isn't already a .reveal tile */
  if (!reduce && "IntersectionObserver" in window) {
    const targets = [...document.querySelectorAll("main .section-heading, main .glass-card, main .card, main .skill-card, main .inner-feature-card, main .inner-study-card, main .interest-card, main .faq-item, main .timeline-entry, main .job-entry, main .how-ai-step, main .home-gear-card")]
      .filter((el) => !el.classList.contains("reveal") && !el.closest(".reveal"));
    const vh = window.innerHeight;
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("mx-in");
      en.target.classList.remove("mx-pre");
      io.unobserve(en.target);
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    const seen = new Map();
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < vh * 0.95) return; // already on screen: leave alone
      const parent = el.parentElement;
      const i = seen.get(parent) || 0;
      seen.set(parent, i + 1);
      el.style.setProperty("--mx-delay", `${Math.min(i, 5) * 70}ms`);
      el.classList.add("mx-pre");
      io.observe(el);
    });
  }

  /* 4. Subtle portrait tilt (desktop pointers only) */
  const portrait = document.querySelector(".home-hero-portrait");
  if (portrait && !reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    portrait.addEventListener("pointermove", (e) => {
      const r = portrait.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      portrait.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
    });
    portrait.addEventListener("pointerleave", () => { portrait.style.transform = ""; });
  }

  /* 5. Mobile action dock: appears after the hero, hides near the contact band / footer */
  const page = document.body.dataset.page || "";
  if (page === "home") {
    const dock = document.createElement("nav");
    dock.className = "mx-dock";
    dock.setAttribute("aria-label", "Quick actions");
    dock.innerHTML = '<a href="/resume/">Resume</a><a class="is-primary" href="#contact-section">Message me</a>';
    document.body.appendChild(dock);
    document.body.classList.add("has-dock");
    const contact = document.getElementById("contact-section");
    if (!contact) dock.querySelector(".is-primary").setAttribute("href", "/contact/");
    let inContact = false;
    const update = () => {
      const on = window.scrollY > window.innerHeight * 0.6 && !inContact;
      dock.classList.toggle("is-on", on);
      document.body.classList.toggle("dock-on", on);
    };
    if (contact && "IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { inContact = en.isIntersecting; update(); }, { threshold: 0.25 }).observe(contact);
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* 6. Live Philippine time tile */
  const clock = document.querySelector("[data-mx-clock]");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-PH", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Manila" });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 15000);
  }

  /* 7. "Cookie preferences" in the footer: pages without the banner send you to the policy */
  document.addEventListener("click", (e) => {
    if (!e.target.closest?.("[data-open-cookie-preferences]")) return;
    if (document.querySelector("[data-spotify-facade]")) return; // main.js handles it here
    location.href = "/privacy/#cookies";
  });

  /* 8. Living background, cursor glow, tilt, ripple, split headings, count-up (v4.2.0) */
  const root = document.documentElement;
  const weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2);
  if (weak) root.classList.add("mx-lite");

  // The page background stays flat; no injected glow layer.
  document.addEventListener("visibilitychange", () => root.classList.toggle("mx-hidden", document.hidden));

  // Button ripple
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest?.(".button");
    if (!b || reduce) return;
    const r = b.getBoundingClientRect();
    const d = document.createElement("span");
    d.className = "mx-ripple";
    d.style.left = (e.clientX - r.left) + "px";
    d.style.top = (e.clientY - r.top) + "px";
    b.appendChild(d);
    setTimeout(() => d.remove(), 700);
  });

  // Word-by-word heading reveal (plain-text headings only, so markup is never broken)
  if (!reduce && "IntersectionObserver" in window) {
    const heads = document.querySelectorAll("main .section > h2, main h2.section-title, .page-hero h1");
    const io = new IntersectionObserver((list) => {
      list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("mx-in"); io.unobserve(en.target); } });
    }, { threshold: 0.4 });
    heads.forEach((h) => {
      if (h.children.length || h.classList.contains("mx-split")) return;
      const words = h.textContent.trim().split(/\s+/);
      if (!words.length || words.length > 14) return;
      h.setAttribute("aria-label", h.textContent.trim());
      h.innerHTML = words.map((w, i) => '<span class="mx-w" aria-hidden="true" style="--w:' + i + '"><span>' + w.replace(/[&<>]/g, "") + '</span></span>').join(" ");
      h.classList.add("mx-split");
      io.observe(h);
    });
  }

  // Count-up numbers
  const counts = document.querySelectorAll("[data-count]");
  if (counts.length && !reduce && "IntersectionObserver" in window) {
    const cio = new IntersectionObserver((list) => {
      list.forEach((en) => {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        const el = en.target, end = Number(el.dataset.count) || 0, t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / 1400);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counts.forEach((el) => cio.observe(el));
  }

  /* 9. Magnetic CTAs (desktop pointers only): buttons lean toward the cursor */
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".home-hero-links .home-text-link").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.22, y = (e.clientY - (r.top + r.height / 2)) * 0.32;
        b.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
      });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
  }

  /* 10. Pinned "How I work": desktop only. The section holds still while steps light up as you scroll. */
  (() => {
    const sec = document.querySelector(".how-ai");
    if (!sec || reduce || !window.matchMedia("(min-width: 980px) and (hover: hover)").matches) return;
    const steps = [...sec.querySelectorAll(".how-ai-step")];
    if (!steps.length) return;
    const wrap = document.createElement("div"); wrap.className = "how-pin";
    while (sec.firstChild) wrap.appendChild(sec.firstChild);
    const bar = document.createElement("div"); bar.className = "how-pin-bar"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>";
    wrap.appendChild(bar); sec.appendChild(wrap);
    sec.classList.add("is-pinned");
    sec.style.minHeight = (100 + steps.length * 60) + "svh";
    let tick = false;
    const update = () => {
      tick = false;
      const r = sec.getBoundingClientRect(), span = r.height - innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 1;
      sec.style.setProperty("--p", p.toFixed(3));
      const n = Math.min(steps.length, Math.floor(p * (steps.length + 0.6)) + 1);
      steps.forEach((el, i) => el.classList.toggle("is-on", i < n));
    };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  })();
})();
