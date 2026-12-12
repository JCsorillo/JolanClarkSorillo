/* About and personal gear galleries v1.3.0. */
(() => {
  const SPRITE = "/img/personal-gear/gear-gallery-sprite.webp?v=2.0.0";
  const PRODUCT_SPRITE = "/img/personal-gear/fishing-gallery-sprite.avif?v=2.0.0";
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
  const setProductFrame = (layer, index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    layer.style.backgroundPosition = `${column * 50}% ${row * 25}%`;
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

  /* Fishing rod and reel: one shared clock keeps both galleries perfectly in sync. */
  const productCaptions = {
    rod: [
      "Mavllos MAX Carbon rod overview",
      "EVA comfort handle",
      "Ceramic guide rings",
      "Reinforced reel seat",
      "Rod sections and handle",
      "Multiple-water rod design",
    ],
    reel: [
      "Unloading alarm sound disc",
      "Swivel-in rocker arm",
      "Zinc-alloy toothed drive",
      "Smooth, durable construction",
      "9+1 stainless-steel bearings",
      "Carbon drag washer detail",
      "Sealing and water-resistant design",
      "BEARKING product specifications",
      "20 kg braking-force feature",
    ],
  };
  const productGalleries = [...document.querySelectorAll("[data-gear-slideshow]")].map((root) => {
    const kind = root.dataset.gearSlideshow;
    const frames = kind === "rod" ? [0, 1, 2, 3, 4, 5] : [6, 7, 8, 9, 10, 11, 12, 13, 14];
    const layers = [...root.querySelectorAll("[data-gear-layer]")];
    const caption = root.querySelector("[data-gear-caption]");
    const count = root.querySelector("[data-gear-count]");
    if (layers.length !== 2 || !caption || !count || !productCaptions[kind]) return null;
    setProductFrame(layers[0], frames[0]);
    setProductFrame(layers[1], frames[1]);
    caption.textContent = productCaptions[kind][0];
    count.textContent = "1 / " + frames.length;
    return { root, kind, frames, layers, caption, count, index: 0, active: 0 };
  }).filter(Boolean);

  if (productGalleries.length) {
    let manuallyPaused = reducedMotion;
    let productTimer = 0;
    let transitioning = false;
    const hovered = new Set();
    const isPaused = () => manuallyPaused || hovered.size > 0 || document.hidden;
    const updatePauseState = () => {
      const paused = isPaused();
      productGalleries.forEach(({ root, kind }) => {
        root.classList.toggle("is-paused", paused);
        root.setAttribute("aria-pressed", String(paused));
        root.setAttribute("aria-label", (paused ? "Resume" : "Pause") + " the " + (kind === "rod" ? "fishing rod" : "spinning reel") + " photo slideshow");
      });
    };
    const schedule = (delay = 4700) => {
      clearTimeout(productTimer);
      if (!isPaused()) productTimer = setTimeout(advanceTogether, delay);
    };
    const advanceTogether = () => {
      if (isPaused() || transitioning) return;
      transitioning = true;
      const pending = productGalleries.map((gallery) => {
        const nextIndex = (gallery.index + 1) % gallery.frames.length;
        const nextLayer = gallery.active === 0 ? 1 : 0;
        setProductFrame(gallery.layers[nextLayer], gallery.frames[nextIndex]);
        gallery.layers[nextLayer].classList.remove("is-active");
        return { gallery, nextIndex, nextLayer };
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (isPaused()) { transitioning = false; return; }
        pending.forEach(({ gallery, nextIndex, nextLayer }) => {
          gallery.layers[gallery.active].classList.remove("is-active");
          gallery.layers[nextLayer].classList.add("is-active");
          gallery.active = nextLayer;
          gallery.index = nextIndex;
          gallery.caption.textContent = productCaptions[gallery.kind][nextIndex];
          gallery.count.textContent = (nextIndex + 1) + " / " + gallery.frames.length;
        });
        setTimeout(() => { transitioning = false; schedule(); }, 950);
      }));
    };

    productGalleries.forEach(({ root }) => {
      root.addEventListener("click", (event) => {
        if (event.target.closest("a, button")) return;
        manuallyPaused = !manuallyPaused;
        updatePauseState();
        schedule(300);
      });
      root.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          manuallyPaused = !manuallyPaused;
          updatePauseState();
          schedule(300);
        }
      });
      root.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") {
          hovered.add(root);
          updatePauseState();
          clearTimeout(productTimer);
        }
      });
      root.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "mouse") {
          hovered.delete(root);
          updatePauseState();
          schedule();
        }
      });
    });
    document.addEventListener("visibilitychange", () => {
      updatePauseState();
      if (isPaused()) clearTimeout(productTimer);
      else schedule(800);
    });
    motionQuery.addEventListener?.("change", (event) => {
      reducedMotion = event.matches;
      manuallyPaused = event.matches;
      updatePauseState();
      if (isPaused()) clearTimeout(productTimer);
      else schedule(800);
    });
    updatePauseState();
    if (!reducedMotion) schedule(2600);
  }

  /* Badminton gallery: use the verified full-racket photo for clean, intentional detail crops. */
  const racket = document.querySelector("[data-racket-gallery]");
  if (racket) {
    const photos = [
      { view: "is-string-detail", label: "Kawasaki Flex Power — string-bed close-up" },
      { view: "is-shaft-detail", label: "Kawasaki Flex Power — shaft detail" },
      { view: "is-full-view", label: "Kawasaki World Championship 2023 Flex Power — full racket" },
    ];
    const imageFrame = racket.querySelector("[data-racket-image]");
    const caption = racket.querySelector("[data-racket-caption]");
    const count = racket.querySelector("[data-racket-count]");
    const dots = racket.querySelector("[data-racket-dots]");
    if (imageFrame && caption && count && dots) {
      let index = 0;
      let pointerStart = null;
      imageFrame.replaceChildren();
      imageFrame.setAttribute("role", "group");
      imageFrame.setAttribute("aria-label", "Badminton racket photograph");
      const photo = document.createElement("img");
      photo.className = "racket-gallery-photo";
      photo.src = "/img/personal-gear/kawasaki-flex-power.svg?v=1.1.0";
      photo.alt = "";
      photo.decoding = "async";
      photo.fetchPriority = "high";
      photo.draggable = false;
      imageFrame.append(photo);
      const render = () => {
        const item = photos[index];
        imageFrame.classList.remove("is-string-detail", "is-shaft-detail", "is-full-view");
        imageFrame.classList.add(item.view);
        imageFrame.setAttribute("aria-label", item.label);
        photo.alt = item.label;
        caption.textContent = item.label;
        count.textContent = (index + 1) + " / " + photos.length;
        [...dots.children].forEach((dot, i) => {
          dot.classList.toggle("is-active", i === index);
          if (i === index) dot.setAttribute("aria-current", "true");
          else dot.removeAttribute("aria-current");
        });
      };
      const go = (delta) => { index = (index + delta + photos.length) % photos.length; render(); };
      dots.replaceChildren();
      photos.forEach((item, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "racket-gallery-dot";
        dot.setAttribute("aria-label", "Show racket photo " + (i + 1));
        dot.addEventListener("click", () => { index = i; render(); });
        dots.append(dot);
      });
      racket.querySelector("[data-racket-prev]")?.addEventListener("click", () => go(-1));
      racket.querySelector("[data-racket-next]")?.addEventListener("click", () => go(1));
      racket.tabIndex = 0;
      racket.addEventListener("pointerdown", (event) => {
        if (event.target.closest("button") || event.pointerType === "mouse" && event.button !== 0) return;
        pointerStart = { x: event.clientX, y: event.clientY };
      });
      racket.addEventListener("pointerup", (event) => {
        if (!pointerStart) return;
        const dx = event.clientX - pointerStart.x;
        const dy = event.clientY - pointerStart.y;
        pointerStart = null;
        if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.15) go(dx < 0 ? 1 : -1);
      });
      racket.addEventListener("pointercancel", () => { pointerStart = null; });
      racket.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
      });
      render();
    }
  }

  /* Preload the single optimized sprite once; all galleries reuse it. */
  const preload = new Image();
  preload.src = SPRITE;
  const productPreload = new Image();
  productPreload.src = PRODUCT_SPRITE;
  document.documentElement.style.setProperty("--gear-gallery-sprite", `url("${SPRITE}")`);
  document.documentElement.style.setProperty("--gear-product-gallery-sprite", `url("${PRODUCT_SPRITE}")`);
})();