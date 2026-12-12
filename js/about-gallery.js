/* About and personal gear galleries. All sprite frames are local, lazy-lightweight and cache-versioned. */
(() => {
  const SPRITE = "/img/personal-gear/gear-gallery-sprite.webp?v=1.0.0";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const framePosition = (index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    return `${(col / 3) * 100}% ${(row / 3) * 100}%`;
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
    if (!reducedMotion) sync();
    else personal.classList.add("is-paused");
  }

  /* Fishing rod and spinning reel: cross-fade between the uploaded product photos. */
  const captions = {
    rod: ["Mavllos MAX Carbon rod overview", "Rod action and finish", "Reinforced reel seat", "Ceramic guide rings", "EVA handle details"],
    reel: ["BEARKING ASSASSIN 3000 overview", "Seller specification chart", "Saltwater big-wheel design", "Sealing and waterproof design", "Stainless-steel bearing system", "Smooth drag and gear assembly", "Zinc-alloy toothed drive disc", "Swivel rocker arm and anti-reverse detail"],
  };
  document.querySelectorAll("[data-gear-slideshow]").forEach((root) => {
    const kind = root.dataset.gearSlideshow;
    const frames = kind === "rod" ? [0, 1, 2, 3, 4] : [5, 6, 7, 8, 9, 10, 11, 12];
    const layers = [...root.querySelectorAll("[data-gear-layer]")];
    const caption = root.querySelector("[data-gear-caption]");
    const count = root.querySelector("[data-gear-count]");
    if (layers.length !== 2) return;
    let index = 0;
    let active = 0;
    let timer = 0;
    let manualPaused = reducedMotion;
    let hovered = false;
    let transitioning = false;
    const isPaused = () => manualPaused || hovered || document.hidden;
    const update = () => {
      root.classList.toggle("is-paused", isPaused());
      root.setAttribute("aria-label", (isPaused() ? "Resume" : "Pause") + " the " + (kind === "rod" ? "fishing rod" : "spinning reel") + " photo slideshow");
    };
    const schedule = (delay = 4700) => {
      clearTimeout(timer);
      if (!isPaused()) timer = setTimeout(advance, delay);
    };
    const advance = () => {
      if (isPaused() || transitioning) return;
      transitioning = true;
      const nextIndex = (index + 1) % frames.length;
      const nextLayer = active === 0 ? 1 : 0;
      setFrame(layers[nextLayer], frames[nextIndex]);
      layers[nextLayer].classList.remove("is-active");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (isPaused()) { transitioning = false; return; }
        layers[active].classList.remove("is-active");
        layers[nextLayer].classList.add("is-active");
        active = nextLayer;
        index = nextIndex;
        caption.textContent = captions[kind][index];
        count.textContent = (index + 1) + " / " + frames.length;
        setTimeout(() => { transitioning = false; schedule(); }, 950);
      }));
    };
    root.addEventListener("click", () => { manualPaused = !manualPaused; update(); schedule(300); });
    root.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); manualPaused = !manualPaused; update(); schedule(300); }
    });
    root.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { hovered = true; update(); clearTimeout(timer); } });
    root.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") { hovered = false; update(); schedule(); } });
    document.addEventListener("visibilitychange", () => { update(); if (isPaused()) clearTimeout(timer); else schedule(800); });
    setFrame(layers[0], frames[0]);
    setFrame(layers[1], frames[1]);
    update();
    if (!reducedMotion) schedule(2600);
  });

  /* Badminton: swipe, mouse-drag, arrows and dots all navigate the same gallery. */
  const racket = document.querySelector("[data-racket-gallery]");
  if (racket) {
    const frames = [13, 14, 15];
    const labels = [
      "Kawasaki World Championship 2023 Flex Power — full racket",
      "Kawasaki Flex Power — frame and string detail",
      "Kawasaki Flex Power — shaft and frame close-up",
    ];
    const image = racket.querySelector("[data-racket-image]");
    const caption = racket.querySelector("[data-racket-caption]");
    const count = racket.querySelector("[data-racket-count]");
    const dots = racket.querySelector("[data-racket-dots]");
    let index = 0;
    let pointerStart = null;
    const render = () => {
      setFrame(image, frames[index]);
      image.setAttribute("aria-label", labels[index]);
      caption.textContent = labels[index];
      count.textContent = (index + 1) + " / " + frames.length;
      [...dots.children].forEach((dot, i) => {
        dot.classList.toggle("is-active", i === index);
        dot.setAttribute("aria-current", i === index ? "true" : "false");
      });
    };
    const go = (delta) => { index = (index + delta + frames.length) % frames.length; render(); };
    frames.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button"; dot.className = "racket-gallery-dot";
      dot.setAttribute("aria-label", "Show racket photo " + (i + 1));
      dot.addEventListener("click", () => { index = i; render(); });
      dots.append(dot);
    });
    racket.querySelector("[data-racket-prev]").addEventListener("click", () => go(-1));
    racket.querySelector("[data-racket-next]").addEventListener("click", () => go(1));
    racket.addEventListener("pointerdown", (event) => { if (event.target.closest("button")) return; pointerStart = event.clientX; });
    racket.addEventListener("pointerup", (event) => {
      if (pointerStart === null) return;
      const delta = event.clientX - pointerStart;
      pointerStart = null;
      if (Math.abs(delta) > 38) go(delta < 0 ? 1 : -1);
    });
    racket.addEventListener("pointercancel", () => { pointerStart = null; });
    racket.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
    });
    render();
  }

  /* Preload the single optimized sprite once; all galleries reuse it. */
  const preload = new Image();
  preload.src = SPRITE;
  document.documentElement.style.setProperty("--gear-gallery-sprite", `url("${SPRITE}")`);
})();