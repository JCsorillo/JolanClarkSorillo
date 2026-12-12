/* theme.js v4.1.6 — homepage review control + always-visible interactive lamp in admin artwork. */
(() => {
  "use strict";
  const PALETTES = [
    ["navy", "Arctic cyan", "#22d3ee"],
    ["indigo", "Indigo", "#818cf8"],
    ["emerald", "Emerald", "#34d399"],
    ["orange", "Amber", "#fb923c"],
    ["crimson", "Rose", "#fb7185"],
    ["mono", "Moonlight", "#cbd5e1"],
  ];
  const KEY = "jcs_accent";
  const valid = (value) => PALETTES.some(([id]) => id === value);
  const read = () => {
    try { const value = localStorage.getItem(KEY); return valid(value) ? value : "navy"; }
    catch { return "navy"; }
  };
  let selected = read();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!document.querySelector('link[href^="/css/lamp-theme.css"]')) {
    const styleLink = document.createElement("link");
    styleLink.rel = "stylesheet";
    styleLink.href = "/css/lamp-theme.css?v=1.1.4";
    document.head.append(styleLink);
  }

  const lampMarkup = `
    <div class="lamp-theme-widget" data-lamp-widget>
      <button class="lamp-theme-trigger" type="button" aria-expanded="false" aria-controls="lamp-theme-panel" aria-label="Open the website color lamp" title="Change website colors">
        <svg viewBox="0 0 64 80" aria-hidden="true" focusable="false">
          <path class="lamp-shade" d="M13 13 Q32 2 51 13 L56 25 Q32 31 8 25 Z"/>
          <path class="lamp-stem" d="M32 27 L32 61 M32 61 L22 70 M32 61 L42 70"/>
          <path class="lamp-base" d="M15 72 Q32 66 49 72"/>
          <path class="lamp-cord" d="M49 24 L49 43"/>
          <circle class="lamp-cord-end" cx="49" cy="47" r="3"/>
        </svg>
        <span class="lamp-theme-trigger-label">Color lamp</span>
      </button>
      <section class="lamp-theme-panel" id="lamp-theme-panel" aria-label="Website color lamp" hidden>
        <div class="lamp-theme-panel-head">
          <div><p class="lamp-theme-kicker">PERSONALIZE THE ATMOSPHERE</p><h2>Pull the cord.</h2></div>
          <button class="lamp-theme-close" type="button" aria-label="Close color lamp">×</button>
        </div>
        <div class="lamp-scene">
          <div class="lamp-beam"></div>
          <svg class="lamp-scene-art" viewBox="0 0 180 210" role="img" aria-label="Desk lamp with a pull cord">
            <ellipse class="lamp-scene-base-shadow" cx="82" cy="194" rx="42" ry="7"/>
            <path class="lamp-scene-base" d="M43 190 Q82 179 121 190 Q82 202 43 190Z"/>
            <path class="lamp-scene-arm" d="M82 185 L64 111 L98 66"/>
            <circle class="lamp-scene-joint" cx="64" cy="111" r="5"/>
            <path class="lamp-scene-shade" d="M66 42 Q95 25 124 42 L137 68 Q96 82 53 68Z"/>
            <path class="lamp-scene-shade-edge" d="M53 68 Q96 82 137 68"/>
            <g class="lamp-scene-pull" data-lamp-cord role="button" tabindex="0" aria-label="Pull the lamp cord to change colors">
            <path class="lamp-scene-cord" d="M124 55 L124 103"/>
            <circle class="lamp-scene-cord-tip" cx="124" cy="109" r="5"/>
          </g>
          </svg>
          <div class="lamp-scene-caption"><span class="lamp-current-dot"></span><span data-lamp-name>Arctic cyan</span></div>
        </div>
        <div class="lamp-theme-instructions">Pull the cord down and release it to change the whole site's accent color. You can also tap the cord.</div>
        <div class="lamp-theme-footer"><span data-lamp-index>01 / 06</span><span>Saved on this device</span></div>
      </section>
    </div>`;
  const mount = () => {
    if (!document.body || document.querySelector("[data-lamp-widget]")) return;
    const homeReviews = document.querySelector("#reviews.reviews-section, [data-reviews].reviews-section");
    const adminArt = document.querySelector(".auth-art");
    const isAdmin = Boolean(adminArt && document.querySelector(".auth-card"));
    if (!isAdmin && !homeReviews) return;
    const mountPoint = isAdmin ? adminArt : homeReviews;
    mountPoint.insertAdjacentHTML(isAdmin ? "beforeend" : "afterbegin", lampMarkup);
    const widget = mountPoint.querySelector("[data-lamp-widget]");
    if (isAdmin) {
      widget.classList.add("lamp-admin-display");
      const triggerButton = widget.querySelector(".lamp-theme-trigger");
      const panelElement = widget.querySelector(".lamp-theme-panel");
      triggerButton.hidden = true;
      panelElement.hidden = false;
      widget.querySelector(".lamp-theme-close").hidden = true;
    }
    const trigger = widget.querySelector(".lamp-theme-trigger");
    const panel = widget.querySelector(".lamp-theme-panel");
    const cord = widget.querySelector("[data-lamp-cord]");
    const close = widget.querySelector(".lamp-theme-close");
    const name = widget.querySelector("[data-lamp-name]");
    const index = widget.querySelector("[data-lamp-index]");
    const apply = (id) => {
      selected = id;
      document.documentElement.dataset.accent = id;
      try { localStorage.setItem(KEY, id); } catch {}
      const item = PALETTES.find(([key]) => key === id);
      name.textContent = item[1];
      index.textContent = `${String(PALETTES.findIndex(([key]) => key === id) + 1).padStart(2, "0")} / 06`;
      widget.style.setProperty("--lamp-color", item[2]);
      widget.classList.remove("is-pulling");
      if (!reduceMotion) {
        widget.classList.remove("lamp-flash");
        void widget.offsetWidth;
        widget.classList.add("lamp-flash");
      }
    };
    const advance = () => {
      const next = (PALETTES.findIndex(([id]) => id === selected) + 1) % PALETTES.length;
      apply(PALETTES[next][0]);
    };
    const setOpen = (open) => {
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      widget.classList.toggle("is-open", open);
      if (open) cord.focus({ preventScroll: true });
    };
    if (!isAdmin) {
      trigger.addEventListener("click", () => setOpen(panel.hidden));
      close.addEventListener("click", () => { setOpen(false); trigger.focus(); });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !panel.hidden) { setOpen(false); trigger.focus(); }
      });
    }
    let startY = null;
    let lastDelta = 0;
    let suppressClick = false;
    const resetCord = () => {
      widget.classList.remove("is-pulling", "lamp-pulled");
      cord.style.transform = "";
    };
    cord.addEventListener("pointerdown", (event) => {
      startY = event.clientY;
      lastDelta = 0;
      suppressClick = false;
      cord.setPointerCapture?.(event.pointerId);
      widget.classList.add("is-pulling");
      event.preventDefault();
    });
    cord.addEventListener("pointermove", (event) => {
      if (startY === null) return;
      lastDelta = Math.max(0, Math.min(68, event.clientY - startY));
      cord.style.transform = `translateY(${lastDelta}px)`;
    });
    cord.addEventListener("pointerup", () => {
      if (startY === null) return;
      const pulled = lastDelta > 14;
      startY = null;
      suppressClick = true;
      if (pulled) {
        advance();
        widget.classList.add("lamp-pulled");
      }
      cord.style.transform = "";
      widget.classList.remove("is-pulling");
      window.setTimeout(() => { suppressClick = false; resetCord(); }, 420);
    });
    cord.addEventListener("pointercancel", () => { startY = null; resetCord(); });
    cord.addEventListener("click", () => {
      if (suppressClick) return;
      advance();
      widget.classList.add("lamp-pulled");
      window.setTimeout(resetCord, 300);
    });
    cord.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        advance();
      }
    });
    apply(selected);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();