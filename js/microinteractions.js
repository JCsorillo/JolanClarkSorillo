/* High-craft micro-interactions v1.0.5
   Progressive enhancement only: no behavior is required for core navigation, forms or content. */
export function initHighCraftInteractions() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!document.querySelector("#microinteraction-styles")) {
    const link = document.createElement("link");
    link.id = "microinteraction-styles";
    link.rel = "stylesheet";
    link.href = "/css/microinteractions.css?v=1.0.7";
    document.head.append(link);
  }

  // 1. Toggle squash: a short, tactile press response without changing control state.
  document.addEventListener("pointerdown", (event) => {
    const control = event.target.closest(".theme-toggle, .menu-toggle, .filter-button, .game-filter-list button, .project-carousel-arrow, .project-carousel-dot, .calendar-day, .shop-category, [role='tab']");
    if (!control || reducedMotion.matches || control.disabled || typeof control.animate !== "function") return;
    control.animate(
      [{ transform: "scale(1)" }, { transform: "scaleX(.91) scaleY(1.07)" }, { transform: "scale(1)" }],
      { duration: 210, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
  }, { passive: true });

  // 4. Tap-pill glide: FLIP the newly selected filter/tab from the old active position.
  document.addEventListener("click", (event) => {
    const next = event.target.closest(".filter-button, .game-filter-list button, .shop-category, [role='tab']");
    if (!next || reducedMotion.matches || typeof next.animate !== "function") return;
    const group = next.parentElement;
    if (!group) return;
    const previous = group.querySelector(".filter-button[aria-pressed='true'], .game-filter-list button[aria-pressed='true'], .shop-category[aria-pressed='true'], [role='tab'][aria-selected='true']");
    if (!previous || previous === next) return;
    const from = previous.getBoundingClientRect();
    const to = next.getBoundingClientRect();
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    next.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
      { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
  }, true);

  // 7. Origin-aware command palette: open motion grows from the invoking pointer/keyboard focus.
  let pointer = null;
  document.addEventListener("pointerdown", (event) => { pointer = { x: event.clientX, y: event.clientY, at: performance.now() }; }, { passive: true });
  const palette = document.getElementById("command-palette");
  if (palette && "MutationObserver" in window) {
    const observer = new MutationObserver(() => {
      if (!palette.open) return;
      const rect = palette.getBoundingClientRect();
      const active = document.activeElement;
      const focusRect = active && active !== document.body ? active.getBoundingClientRect?.() : null;
      const recentPointer = pointer && performance.now() - pointer.at < 1200 ? pointer : null;
      const originX = recentPointer ? recentPointer.x - rect.left : focusRect ? focusRect.left + focusRect.width / 2 - rect.left : rect.width / 2;
      const originY = recentPointer ? recentPointer.y - rect.top : focusRect ? focusRect.top + focusRect.height / 2 - rect.top : 0;
      palette.style.setProperty("--micro-origin-x", `${Math.max(0, Math.min(rect.width, originX))}px`);
      palette.style.setProperty("--micro-origin-y", `${Math.max(0, Math.min(rect.height, originY))}px`);
      palette.classList.remove("micro-origin-open");
      requestAnimationFrame(() => palette.classList.add("micro-origin-open"));
      pointer = null;
    });
    observer.observe(palette, { attributes: true, attributeFilter: ["open"] });
  }

  // 8. Search expand: focused search fields gain room without forcing page overflow.
  document.querySelectorAll("#store-search, #shop-search, .command-search, #adm-shop-search").forEach((input) => {
    input.addEventListener("focus", () => input.closest(".store-search, .shop-search, .modal-card, .adm-shop-toolbar")?.classList.add("micro-search-focused"));
    input.addEventListener("blur", () => input.closest(".store-search, .shop-search, .modal-card, .adm-shop-toolbar")?.classList.remove("micro-search-focused"));
  });

  // 9. Velocity tilt: subtle pointer-momentum tilt on content cards only (desktop fine pointers).
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (finePointer.matches && !reducedMotion.matches) {
    const cards = document.querySelectorAll(".store-card, .product-card, .interest-card, .home-gear-card");
    cards.forEach((card) => {
      let last = null;
      let frame = 0;
      card.addEventListener("pointermove", (event) => {
        const now = performance.now();
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / Math.max(1, rect.width) - .5;
        const y = (event.clientY - rect.top) / Math.max(1, rect.height) - .5;
        const dt = last ? Math.max(8, now - last.t) : 16;
        const vx = last ? (event.clientX - last.x) / dt : 0;
        const vy = last ? (event.clientY - last.y) / dt : 0;
        last = { x: event.clientX, y: event.clientY, t: now };
        const tiltX = Math.max(-3.5, Math.min(3.5, -y * 2.8 - vy * 7));
        const tiltY = Math.max(-3.5, Math.min(3.5, x * 2.8 + vx * 7));
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const angle = Math.hypot(tiltX, tiltY);
          card.style.setProperty("--micro-tilt-axis-x", angle ? String(tiltY / angle) : "1");
          card.style.setProperty("--micro-tilt-axis-y", angle ? String(tiltX / angle) : "0");
          card.style.setProperty("--micro-tilt-angle", `${Math.min(4.5, angle).toFixed(2)}deg`);
          card.classList.add("micro-tilting");
        });
      }, { passive: true });
      const reset = () => {
        last = null;
        card.classList.remove("micro-tilting");
        card.style.removeProperty("--micro-tilt-axis-x");
        card.style.removeProperty("--micro-tilt-axis-y");
        card.style.removeProperty("--micro-tilt-angle");
      };
      card.addEventListener("pointerleave", reset, { passive: true });
      card.addEventListener("pointercancel", reset, { passive: true });
    });
  }

  // 10. Liquid heart: activate only on explicitly authored like controls; never creates favorites.
  document.addEventListener("click", (event) => {
    const heart = event.target.closest("[data-liquid-heart]");
    if (!heart) return;
    const active = heart.getAttribute("aria-pressed") !== "true";
    heart.setAttribute("aria-pressed", String(active));
    heart.classList.toggle("is-liked", active);
    if (!reducedMotion.matches && typeof heart.animate === "function") heart.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.28,.82)" }, { transform: "scale(.92,1.12)" }, { transform: "scale(1)" }],
      { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
  });
}
