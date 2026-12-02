/* lively.js - v3.0.2 Interactive Polish & Controls */

export function initLivelyEffects() {
  initScrollProgressBar();
  initGiantClockPanel();
  initMagneticButtons();
  initCardCursorGlare();
  initGamePreviewCarousel();
}

function initGamePreviewCarousel() {
  const carousel = document.querySelector("[data-game-carousel]");
  if (!carousel) return;

  import("./game-lobby.js?v=2.2.8").then(() => {
    const next = carousel.querySelector("[data-game-preview-next]");
    if (!next) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let isVisible = false;
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };
    const sync = () => {
      const shouldRotate = isVisible && !document.hidden && !reducedMotion.matches &&
        !carousel.contains(document.activeElement);
      if (!shouldRotate) {
        stop();
      } else if (!timer) {
        timer = window.setInterval(() => next.click(), 5000);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      sync();
    }, { threshold: 0.15 });
    observer.observe(carousel);
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener?.("change", sync);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", () => requestAnimationFrame(sync));
  }).catch((error) => {
    console.error("Could not load game preview carousel.", error);
  });
}

/* 1. Scroll Progress Bar */
function initScrollProgressBar() {
  if (document.querySelector(".scroll-progress-bar")) return;
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress-bar";
  document.body.appendChild(progressBar);

  const updateProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${scrollPercent}%`;
  };

  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
}

/* 2. Giant Entertainment Clock Panel */
function initGiantClockPanel() {
  const digitsEl = document.querySelector("#giant-digits");
  const secondsEl = document.querySelector("#giant-seconds");
  const ampmEl = document.querySelector("#giant-ampm");
  const dateEl = document.querySelector("#giant-date");
  const greetingEl = document.querySelector("#giant-greeting");

  if (!digitsEl) return;

  const updateGiantClock = () => {
    const now = new Date();

    // Asia/Manila Date String
    const dateOptions = {
      timeZone: "Asia/Manila",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    };
    if (dateEl) {
      dateEl.textContent = new Intl.DateTimeFormat("en-PH", dateOptions).format(now);
    }

    // Asia/Manila Time
    const timeOptions = {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    };
    const timeParts = new Intl.DateTimeFormat("en-PH", timeOptions).formatToParts(now);

    let hours = "12", minutes = "00", seconds = "00", dayPeriod = "AM";
    timeParts.forEach(part => {
      if (part.type === "hour") hours = part.value;
      if (part.type === "minute") minutes = part.value;
      if (part.type === "second") seconds = part.value;
      if (part.type === "dayPeriod") dayPeriod = part.value.toUpperCase();
    });

    if (digitsEl) {
      digitsEl.innerHTML = `${hours}<span class="clock-colon">:</span>${minutes}`;
    }
    if (secondsEl) secondsEl.textContent = `:${seconds}`;
    if (ampmEl) ampmEl.textContent = dayPeriod;

    // Manila Hour Greeting
    const manilaHour = Number(new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      hourCycle: "h23"
    }).format(now));

    let greeting = "Good morning.";
    if (manilaHour >= 12 && manilaHour < 17) {
      greeting = "Good afternoon.";
    } else if (manilaHour >= 17 && manilaHour < 22) {
      greeting = "Good evening.";
    } else if (manilaHour >= 22 || manilaHour < 5) {
      greeting = "Good night.";
    }

    if (greetingEl) greetingEl.textContent = greeting;
  };

  updateGiantClock();
  setInterval(updateGiantClock, 1000);
}

/* 3. Magnetic Button Effect */
function initMagneticButtons() {
  if (window.innerWidth < 900 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".button, .round-btn-main, .dock-dot-btn").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate3d(${x * 0.25}px, ${y * 0.25}px, 0)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

/* 4. Cursor Glare Effect on Cards */
function initCardCursorGlare() {
  if (window.innerWidth < 900 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.querySelectorAll(".glass-card, .card, .interest-card, .store-card, .project-card, .game-catalogue-card, .game-stage-panel, .game-arcade-preview, .local-playlist").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });
  });
}

initLivelyEffects();
