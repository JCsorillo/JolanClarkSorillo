/* About portrait gallery v1.5.0. */
(() => {
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery.matches;
  const framePosition = (index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    return `${col * 100}% ${(row / 3) * 100}%`;
  };
  const setFrame = (layer, index) => {
    layer.style.backgroundPosition = framePosition(index);
    layer.dataset.frame = String(index);
  };
  /* Personal portrait gallery: tap/click toggles; hover pauses temporarily. */
  const personal = document.querySelector("[data-about-photo-gallery]");
  if (personal) {
    const slots = [...personal.querySelectorAll("[data-photo-slot]")].map((card) => ({
      card,
      layers: [...card.querySelectorAll("[data-photo-layer]")],
      caption: card.querySelector("[data-photo-caption]"),
      currentLayer: 0,
      currentPath: card.dataset.currentPhoto || "",
      incomingPath: "",
      timer: 0,
      transitioning: false,
    }));
    const photos = [
      { src: "/img/1.webp", caption: "Black-and-white portrait", alt: "Black-and-white portrait of Jolan Clark A. Sorillo" },
      { src: "/img/2.webp", caption: "Casual portrait", alt: "Casual portrait of Jolan Clark A. Sorillo" },
      { src: "/img/3.webp", caption: "Portrait", alt: "Portrait of Jolan Clark A. Sorillo" },
      { src: "/img/4.webp", caption: "A candid photo", alt: "Candid photo of Jolan Clark A. Sorillo" },
      { src: "/img/5.webp", caption: "Portrait", alt: "Portrait of Jolan Clark A. Sorillo" },
      { src: "/img/8.webp", caption: "Portrait", alt: "Portrait of Jolan Clark A. Sorillo" },
    ];
    let manuallyPaused = reducedMotion;
    let hovered = false;
    let disposed = false;
    const paused = () => manuallyPaused || hovered || disposed || document.hidden;
    const reserved = () => new Set(slots.flatMap((slot) => [slot.currentPath, slot.incomingPath].filter(Boolean)));
    const randomDelay = () => 3600 + Math.floor(Math.random() * 1000);
    const clearTimers = () => slots.forEach((slot) => { clearTimeout(slot.timer); slot.timer = 0; });
    const schedule = (slot, delay = randomDelay()) => {
      clearTimeout(slot.timer);
      if (!paused()) slot.timer = setTimeout(() => advance(slot), delay);
    };
    const advance = async (slot) => {
      if (paused() || slot.transitioning) return;
      const choices = photos.filter((photo) => !reserved().has(photo.src));
      if (!choices.length) return schedule(slot, 1200);
      const next = choices[Math.floor(Math.random() * choices.length)];
      const nextLayer = slot.currentLayer === 0 ? 1 : 0;
      const image = slot.layers[nextLayer];
      slot.transitioning = true;
      slot.incomingPath = next.src;
      image.classList.remove("is-active");
      image.alt = next.alt;
      image.setAttribute("aria-hidden", "true");
      image.src = next.src;
      try {
        if (image.decode) await image.decode();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      } catch {
        image.removeAttribute("src"); image.alt = ""; slot.incomingPath = ""; slot.transitioning = false;
        return schedule(slot, 1800);
      }
      if (paused()) {
        image.removeAttribute("src"); image.alt = ""; slot.incomingPath = ""; slot.transitioning = false;
        return;
      }
      const previous = slot.layers[slot.currentLayer];
      previous.setAttribute("aria-hidden", "true");
      image.setAttribute("aria-hidden", "false");
      previous.classList.remove("is-active");
      image.classList.add("is-active");
      setTimeout(() => {
        previous.removeAttribute("src"); previous.alt = "";
        slot.currentLayer = nextLayer; slot.currentPath = next.src; slot.incomingPath = "";
        slot.transitioning = false; slot.card.dataset.currentPhoto = next.src;
        slot.caption.textContent = next.caption;
        slot.layers.forEach((layer, index) => layer.setAttribute("aria-hidden", String(index !== slot.currentLayer)));
        schedule(slot);
      }, 560);
    };
    const sync = () => {
      personal.classList.toggle("is-paused", paused());
      if (paused()) clearTimers();
      else slots.forEach((slot, i) => schedule(slot, 900 + i * 1350));
    };
    personal.addEventListener("click", (event) => {
      if (!event.target.closest("[data-photo-slot]")) return;
      manuallyPaused = !manuallyPaused;
      sync();
    });
    personal.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse") { hovered = true; sync(); }
    });
    personal.addEventListener("pointerleave", (event) => {
      if (event.pointerType === "mouse") { hovered = false; sync(); }
    });
    document.addEventListener("visibilitychange", sync);
    motionQuery.addEventListener?.("change", (event) => { reducedMotion = event.matches; manuallyPaused = event.matches; sync(); });
    if (!reducedMotion) sync();
    else personal.classList.add("is-paused");
  }

})();
