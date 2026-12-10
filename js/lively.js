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
  const formatButton = document.querySelector("#clock-format-toggle");
  const panel = document.querySelector(".giant-clock-panel");
  if (!digitsEl || !panel) return;

  const storageKey = "jcs_clock_format";
  let hour12 = true;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "24h") hour12 = false;
    if (saved === "12h") hour12 = true;
  } catch {}

  const formatter = (options) => new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", ...options });
  const updateGiantClock = () => {
    const now = new Date();
    const timeParts = formatter({
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12, hourCycle: hour12 ? "h12" : "h23"
    }).formatToParts(now);
    const part = (type) => timeParts.find((item) => item.type === type)?.value || "";
    const hours = part("hour");
    const minutes = part("minute");
    const seconds = part("second");
    const dayPeriod = part("dayPeriod").toUpperCase();

    digitsEl.replaceChildren();
    digitsEl.append(document.createTextNode(hours));
    const colon = document.createElement("span");
    colon.className = "clock-colon";
    colon.setAttribute("aria-hidden", "true");
    colon.textContent = ":";
    digitsEl.append(colon, document.createTextNode(minutes));
    if (secondsEl) secondsEl.textContent = `:${seconds}`;
    if (ampmEl) {
      ampmEl.textContent = hour12 ? dayPeriod : "PHT";
      ampmEl.hidden = false;
    }
    if (dateEl) dateEl.textContent = formatter({
      weekday: "long", year: "numeric", month: "long", day: "numeric"
    }).format(now);

    const hour = Number(formatter({ hour: "numeric", hourCycle: "h23" }).format(now));
    const greeting = hour >= 5 && hour < 12 ? "Good morning."
      : hour >= 12 && hour < 17 ? "Good afternoon."
      : hour >= 17 && hour < 22 ? "Good evening." : "Good night.";
    if (greetingEl) greetingEl.textContent = greeting;
    panel.dataset.hour = String(hour);
    panel.dataset.minute = String(Number(minutes));
    panel.dataset.second = String(Number(seconds));
    panel.setAttribute("aria-label", `Current time in Iloilo City: ${hours}:${minutes}:${seconds} ${hour12 ? dayPeriod : "Philippine Time"}`);
  };

  const updateFormatButton = () => {
    if (!formatButton) return;
    formatButton.textContent = hour12 ? "12-hour" : "24-hour";
    formatButton.setAttribute("aria-pressed", String(!hour12));
    formatButton.setAttribute("aria-label", `Switch to ${hour12 ? "24-hour" : "12-hour"} time`);
  };
  if (formatButton) {
    updateFormatButton();
    formatButton.addEventListener("click", () => {
      hour12 = !hour12;
      try { localStorage.setItem(storageKey, hour12 ? "12h" : "24h"); } catch {}
      updateFormatButton();
      updateGiantClock();
    });
  }
  updateGiantClock();
  window.setInterval(updateGiantClock, 1000);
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
