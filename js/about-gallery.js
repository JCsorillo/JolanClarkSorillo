const gallery = document.querySelector("[data-about-photo-gallery]");
if (gallery) {
  const slots = [...gallery.querySelectorAll("[data-photo-slot]")].map((card) => ({
    card,
    layers: [...card.querySelectorAll("[data-photo-layer]")],
    caption: card.querySelector("[data-photo-caption]"),
    currentLayer: 0,
    currentPath: card.dataset.currentPhoto || "",
    incomingPath: "",
    timer: 0,
    transitioning: false,
  }));
  const toggle = document.querySelector("[data-photo-toggle]");
  const photos = [
    { src: "img/1.webp", caption: "Black-and-white portrait", alt: "Black-and-white portrait of Jolan Clark A. Sorillo" },
    { src: "img/2.webp", caption: "Casual portrait", alt: "Casual portrait of Jolan Clark A. Sorillo" },
    { src: "img/3.webp", caption: "Portrait", alt: "Portrait of Jolan Clark A. Sorillo" },
    { src: "img/4.webp", caption: "A candid photo", alt: "Candid photo of Jolan Clark A. Sorillo" },
    { src: "img/5.webp", caption: "Portrait", alt: "Portrait of Jolan Clark A. Sorillo" },
    { src: "img/8.webp", caption: "Portrait", alt: "Portrait of Jolan Clark A. Sorillo" },
  ];
  const photoBySrc = new Map(photos.map((photo) => [photo.src, photo]));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = reducedMotion;
  let disposed = false;

  const reservedPhotos = () => new Set(slots.flatMap((slot) =>
    [slot.currentPath, slot.incomingPath].filter(Boolean)
  ));

  const randomDelay = () => 5600 + Math.floor(Math.random() * 2600);

  const updateToggle = () => {
    if (!toggle) return;
    toggle.textContent = paused ? "Play slideshow" : "Pause slideshow";
    toggle.setAttribute("aria-pressed", String(paused));
  };

  const clearTimers = () => slots.forEach((slot) => {
    window.clearTimeout(slot.timer);
    slot.timer = 0;
  });

  const schedule = (slot, delay = randomDelay()) => {
    window.clearTimeout(slot.timer);
    if (paused || disposed || document.hidden) return;
    slot.timer = window.setTimeout(() => advance(slot), delay);
  };

  const advance = async (slot) => {
    if (paused || disposed || document.hidden || slot.transitioning) return;
    const reserved = reservedPhotos();
    const choices = photos.filter((photo) => !reserved.has(photo.src));
    if (!choices.length) {
      schedule(slot, 1200);
      return;
    }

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
    } catch {
      slot.incomingPath = "";
      slot.transitioning = false;
      schedule(slot, 1800);
      return;
    }

    if (paused || disposed || document.hidden) {
      image.removeAttribute("src");
      slot.incomingPath = "";
      slot.transitioning = false;
      return;
    }

    image.classList.add("is-active");
    window.setTimeout(() => {
      const previous = slot.layers[slot.currentLayer];
      previous.classList.remove("is-active");
      previous.removeAttribute("src");
      previous.alt = "";
      slot.currentLayer = nextLayer;
      slot.currentPath = next.src;
      slot.incomingPath = "";
      slot.transitioning = false;
      slot.card.dataset.currentPhoto = next.src;
      slot.caption.textContent = next.caption;
      slot.layers.forEach((layer, index) => {
        layer.setAttribute("aria-hidden", String(index !== slot.currentLayer));
      });
      schedule(slot);
    }, 900);
  };

  const start = () => {
    paused = false;
    updateToggle();
    slots.forEach((slot, index) => schedule(slot, 1100 + index * 1650 + Math.floor(Math.random() * 900)));
  };

  toggle?.addEventListener("click", () => {
    if (paused) start();
    else {
      paused = true;
      clearTimers();
      updateToggle();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearTimers();
      return;
    }
    if (!paused) slots.forEach((slot, index) => schedule(slot, 700 + index * 500));
  });

  updateToggle();
  if (!paused) start();
}
