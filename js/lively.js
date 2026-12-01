/* lively.js - v3.0.0 Interactive Polish & Controls */

export function initLivelyEffects() {
  initScrollProgressBar();
  initGiantClockPanel();
  initMagneticButtons();
  initCardCursorGlare();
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
    const timeParts = new Intl.DateTimeFormat("en-US", timeOptions).formatToParts(now);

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
    const manilaHour = Number(new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Manila",
      hour: "numeric",
      hour12: false
    }).format(now));

    let greeting = "🌅 Good Morning! Time for a productive break.";
    if (manilaHour >= 12 && manilaHour < 17) {
      greeting = "☀️ Good Afternoon! Hope your day is going great.";
    } else if (manilaHour >= 17 && manilaHour < 22) {
      greeting = "🌆 Good Evening! Relax and enjoy the music & games.";
    } else if (manilaHour >= 22 || manilaHour < 5) {
      greeting = "🌙 Working Late? Night owl session active.";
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

  document.querySelectorAll(".glass-card, .card, .interest-card, .store-card, .project-card").forEach((card) => {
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
