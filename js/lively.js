/* lively.js - v3.2.0 Interactive Polish & Controls */

export function initLivelyEffects() {
  if (document.body?.dataset.page === "home") {
    initGamePreviewCarousel();
    return;
  }
  initScrollProgressBar();
  initGiantClockPanel();
  initCalendarPanel();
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


/* 2b. Interactive monthly calendar, using Philippine local dates. */
function initCalendarPanel() {
  const grid = document.querySelector("#calendar-days");
  const monthLabel = document.querySelector("#calendar-month-label");
  const selectionLabel = document.querySelector("#calendar-selection");
  const previousButton = document.querySelector("#calendar-prev");
  const nextButton = document.querySelector("#calendar-next");
  const todayButton = document.querySelector("#calendar-today");
  if (!grid || !monthLabel) return;

  const dateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit"
  });
  const todayParts = Object.fromEntries(dateFormatter.formatToParts(new Date())
    .filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]));
  const today = new Date(Date.UTC(todayParts.year, todayParts.month - 1, todayParts.day, 12));
  let selected = new Date(today);
  let visibleMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1, 12));
  const monthFormatter = new Intl.DateTimeFormat("en-PH", { month: "long", year: "numeric", timeZone: "UTC" });
  const selectedFormatter = new Intl.DateTimeFormat("en-PH", {
    weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC"
  });
  const sameDay = (a, b) => a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() === b.getUTCDate();
  const dateKey = (date) => [date.getUTCFullYear(), String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0")].join("-");

  const render = () => {
    monthLabel.textContent = monthFormatter.format(visibleMonth);
    grid.replaceChildren();
    const first = new Date(Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth(), 1, 12));
    const startOffset = first.getUTCDay();
    const daysInMonth = new Date(Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth() + 1, 0, 12)).getUTCDate();
    const previousMonthDays = new Date(Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth(), 0, 12)).getUTCDate();

    for (let index = 0; index < 42; index += 1) {
      let date;
      let outside = false;
      if (index < startOffset) {
        date = new Date(Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth() - 1,
          previousMonthDays - startOffset + index + 1, 12));
        outside = true;
      } else if (index >= startOffset + daysInMonth) {
        date = new Date(Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth() + 1,
          index - startOffset - daysInMonth + 1, 12));
        outside = true;
      } else {
        date = new Date(Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth(),
          index - startOffset + 1, 12));
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className = "calendar-day";
      button.textContent = String(date.getUTCDate());
      button.dataset.date = dateKey(date);
      button.setAttribute("aria-label", selectedFormatter.format(date));
      if (outside) button.classList.add("is-outside");
      if (sameDay(date, today)) {
        button.classList.add("is-today");
        button.setAttribute("aria-current", "date");
      }
      button.setAttribute("aria-pressed", String(sameDay(date, selected)));
      if (sameDay(date, selected)) button.classList.add("is-selected");
      button.addEventListener("click", () => {
        selected = new Date(date);
        visibleMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 12));
        render();
      });
      grid.append(button);
    }

    if (selectionLabel) {
      selectionLabel.textContent = (sameDay(selected, today) ? "Today · " : "Selected · ") +
        selectedFormatter.format(selected);
    }
  };

  previousButton?.addEventListener("click", () => {
    visibleMonth = new Date(Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth() - 1, 1, 12));
    render();
  });
  nextButton?.addEventListener("click", () => {
    visibleMonth = new Date(Date.UTC(visibleMonth.getUTCFullYear(), visibleMonth.getUTCMonth() + 1, 1, 12));
    render();
  });
  todayButton?.addEventListener("click", () => {
    selected = new Date(today);
    visibleMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1, 12));
    render();
  });
  render();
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
