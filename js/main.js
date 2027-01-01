import { products } from "./products.js?v=5.8.0";
import { collections, stores } from "./stores.js";
import { createProjectCarousel } from "./showcase.js?v=5.8.0";

document.documentElement.classList.add("has-js");

const pages = [
  ["/", "Home", "home"],
  ["/portfolio/", "Portfolio", "portfolio"],
  ["/about/", "About", "about"],
  ["/entertainment/", "Leisure", "entertainment"],
  ["/resume/", "Resume", "resume"],
  ["/contact/", "Contact", "contact"],
];

const iconSvg = (name, size = 20, className = "") =>
  `<svg class="icon icon-${size} icon-${name}${className ? ` ${className}` : ""}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="/img/icons.svg#${name}"></use></svg>`;

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[char]));

const themeIcon = (currentTheme) => iconSvg(currentTheme === "dark" ? "sun" : "moon");
const homeAnchor = (id) => `${document.body?.dataset.page === "home" ? "" : "/"}#${id}`;

function renderHeader() {
  const currentThemeMode = document.documentElement.dataset.themeMode || "system";
  const currentTheme = document.documentElement.dataset.theme || "light";
  const currentThemeLabel = currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  const pageLinks = pages.map(([href, label, page]) =>
    `<a href="${href}"${document.body?.dataset.page === page ? ' aria-current="page"' : ""}>${label}</a>`
  ).join("");
  return `
    <header class="site-header">
      <div class="sidebar-profile">
        <a class="sidebar-avatar" href="/about/" aria-label="About Jolan"><img src="/img/1.webp" alt="Jolan Clark A. Sorillo" width="96" height="96" decoding="async"></a>
        <strong class="sidebar-name">Jolan Clark A. Sorillo</strong>
        <span class="sidebar-role">Web &amp; IT Support · Iloilo City</span>
        <div class="sidebar-social">
          <a href="https://www.linkedin.com/in/jolan-clark-sorillo-011197256/?originalSubdomain=ph" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${iconSvg("linkedin", 18)}</a>
          <a href="https://github.com/JCsorillo" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${iconSvg("github", 18)}</a>
          <a href="https://www.facebook.com/larck.sorillo/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">${iconSvg("facebook", 18)}</a>
        </div>
      </div>
      <div class="nav-shell">
        <a class="brand" href="/#home" aria-label="Jolan Clark A. Sorillo home"><span>Jolan</span></a>
        <div class="nav-actions">
          <button class="theme-toggle" type="button" aria-label="${currentThemeLabel}" title="${currentThemeLabel}" aria-pressed="${currentThemeMode !== "system"}">${themeIcon(currentTheme)}</button>
          <button class="menu-toggle" type="button" aria-label="Open page navigation" aria-expanded="false" aria-controls="primary-navigation">
            <span class="ua-icon" data-ua-icon="menu" aria-hidden="true"><svg class="ua-fallback" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg></span>
          </button>
        </div>
      </div>
      <nav class="nav-menu" id="primary-navigation" aria-label="Pages" inert>
        ${pageLinks}
      </nav>
    </header>`;
}

function renderQuickNavigation() {
  return "";
}

function renderFooter() {
  const links = [
    ["Home", "/", "house"],
    ["Portfolio", "/portfolio/", "briefcase"],
    ["Leisure", "/entertainment/", "package"],
    ["About", "/about/", "file-text"],
    ["Resume", "/resume/", "file-text"],
    ["Shop", "/shop/", "store"],
    ["CICS", "/cics/", "file-text"],
    ["NISU", "/nisu/", "shield-check"],
    ["Contact", "/contact/", "mail"],
  ];

  const footerNav = links.map(([label, href, icon]) =>
    `<a class="footer-nav-link" href="${href}">${iconSvg(icon, 16)}<span>${label}</span></a>`
  ).join("");

  return `
    <footer class="site-footer">
      <div class="container">
        <nav class="footer-primary-nav" aria-label="Footer navigation">
          ${footerNav}
        </nav>

        <div class="footer-divider" style="height: 1px; background: var(--color-border); margin-block: 1rem;"></div>

        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem;">
          <nav class="footer-socials" aria-label="Social links">
            <a href="https://www.facebook.com/larck.sorillo/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">${iconSvg("facebook", 18)}</a>
            <a href="https://www.instagram.com/larck.sorillo/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">${iconSvg("instagram", 18)}</a>
            <a href="https://www.linkedin.com/in/jolan-clark-sorillo-011197256/?originalSubdomain=ph" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">${iconSvg("linkedin", 18)}</a>
            <a href="https://github.com/JCsorillo" target="_blank" rel="noopener noreferrer" aria-label="GitHub">${iconSvg("github", 18)}</a>
            <a class="footer-olj" href="https://www.onlinejobs.ph/jobseekers/info/5161950" target="_blank" rel="noopener noreferrer" aria-label="OnlineJobs.ph profile" title="OnlineJobs.ph profile">OLJ</a>
          </nav>

          <nav class="footer-legal-links" aria-label="Legal links">
            <a href="/privacy/">Privacy Policy</a>
            <a href="/legal/">Terms &amp; Disclaimer</a>
            <button class="cookie-preferences-button" type="button" data-open-cookie-preferences>Media preferences</button>
          </nav>
        </div>

        <div class="footer-bottom-row">
          <p class="footer-bottom" style="margin: 0; border-top: none; padding: 0;">© ${new Date().getFullYear()} Jolan Clark A. Sorillo. All rights reserved.</p>
        </div>
      </div>
    </footer>`;
}

function initStaticIcons() {
  const headingIcons = {
    "featured-title": "package",
    "home-app-title": "package",
    "apps-title": "package",
    "picks-title": "tag",
    "collections-title": "tag",
    "skills-title": "shield-check",
    "experience-title": "briefcase",
    "projects-title": "file-text",
    "education-title": "file-text",
    "faq-title": "message-circle",
  };
  Object.entries(headingIcons).forEach(([id, icon]) => {
    const heading = document.getElementById(id);
    if (!heading) return;
    heading.classList.add("icon-heading");
    heading.insertAdjacentHTML("afterbegin", iconSvg(icon, 24));
  });
  const contactHeading = document.querySelector(".contact-form-panel .section-heading h2");
  if (contactHeading) {
    contactHeading.classList.add("icon-heading");
    contactHeading.insertAdjacentHTML("afterbegin", iconSvg("mail", 24));
  }
  const resumeIcons = {
    Profile: "file-text",
    Skills: "shield-check",
    Education: "file-text",
    Recognition: "shield-check",
    "Professional experience": "briefcase",
    "Selected projects": "briefcase",
    "Additional information": "file-text",
  };
  document.querySelectorAll(".resume-section h2").forEach((heading) => {
    const icon = resumeIcons[heading.textContent.trim()];
    if (!icon) return;
    heading.classList.add("icon-heading");
    heading.insertAdjacentHTML("afterbegin", iconSvg(icon, 24));
  });

  document.querySelectorAll(".contact-card h3").forEach((heading) => {
    const icon = {
      WhatsApp: "whatsapp",
      Viber: "viber",
      Email: "gmail",
      Social: "message-circle",
    }[heading.textContent.trim()];
    if (icon) heading.insertAdjacentHTML("afterbegin", iconSvg(icon, 24));
  });

  document.querySelectorAll(".store-filter-group > .filter-label").forEach((label, index) => {
    label.insertAdjacentHTML("afterbegin", iconSvg(index === 0 ? "filter" : "tag"));
  });

  const socialIcons = {
    Facebook: "facebook",
    Instagram: "instagram",
    LinkedIn: "linkedin",
    GitHub: "github",
    WhatsApp: "whatsapp",
    Viber: "viber",
  };
  document.querySelectorAll(".social-links a").forEach((link) => {
    const label = link.textContent.replace(/[↗→]/g, "").trim();
    if (socialIcons[label]) {
      link.childNodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) node.textContent = node.textContent.replace(/\s*[↗→]\s*$/, "");
      });
      link.insertAdjacentHTML("afterbegin", iconSvg(socialIcons[label]));
    }
  });

  document.querySelectorAll(".inline-link").forEach((link) => {
    link.querySelectorAll('[aria-hidden="true"]').forEach((element) => {
      if (/^[↗→]$/.test(element.textContent.trim())) element.remove();
    });
    link.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) node.textContent = node.textContent.replace(/\s*[↗→]\s*$/, "");
    });
  });

  document.querySelectorAll(".button").forEach((button) => {
    if (button.querySelector(".icon")) return;
    const label = button.textContent.trim();
    const icon = label.startsWith("Download") ? "download"
      : label.startsWith("View Resume") || label.startsWith("Resume") ? "file-text"
      : label.startsWith("View on") ? "external-link"
        : label.startsWith("Search") ? "search"
          : label.startsWith("Go to Shop") ? "store"
            : label.startsWith("Go to Home") ? "house"
              : label.startsWith("Portfolio and Education") ? "briefcase"
            : label.startsWith("Print") ? "file-text"
              : label.startsWith("Inquire") ? "message-circle"
                : label.includes("email") || label.includes("Email") ? "mail"
                  : /[↗→]/.test(label) || label.startsWith("Show more") ? "arrow-up-right" : "";
    if (!icon) return;
    button.querySelectorAll('[aria-hidden="true"]').forEach((element) => {
      if (/^[↗→]$/.test(element.textContent.trim())) element.remove();
    });
    button.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) node.textContent = node.textContent.replace(/\s*[↗→]\s*$/, "");
    });
    if (icon === "arrow-up-right" || icon === "external-link") return;
    button.insertAdjacentHTML("beforeend", iconSvg(icon, 20));
  });

  document.querySelectorAll(".footer-column h2").forEach((heading) => {
    if (heading.querySelector(".icon")) return;
    const icon = socialIcons[heading.textContent.trim()] || ({
      Shop: "store",
      Portfolio: "briefcase",
      Resume: "file-text",
      Contact: "mail",
    }[heading.textContent.trim()]);
    if (icon) heading.insertAdjacentHTML("afterbegin", iconSvg(icon));
  });
}

function initCommandPalette() {
  document.body.insertAdjacentHTML("beforeend", `
    <dialog class="modal command-palette" id="command-palette" aria-label="Quick navigation">
      <div class="modal-card">
        <label class="visually-hidden" for="command-search">Search pages, apps, and collections</label>
        <input class="command-search" id="command-search" type="search" placeholder="Search pages, apps, and collections" autocomplete="off">
        <nav class="command-list" id="command-list" aria-label="Quick results"></nav>
        <p class="palette-hint">Press Esc to close, Ctrl/Cmd + K to open</p>
      </div>
    </dialog>`);
  const dialog = document.querySelector("#command-palette");
  const input = document.querySelector("#command-search");
  const list = document.querySelector("#command-list");
  const commands = [
    ...pages.map(([href, label]) => ({ label, description: "Page", href })),
    { label: "Contact", description: "Page", href: "/contact/" },
    { label: "Bebet Mobile Kiosk", description: "Featured App Showcase", href: "/#featured-app" },
    { label: "Portfolio & Deployed Work", description: "Portfolio", href: "/portfolio/" },
    { label: "Resume & Background", description: "Resume", href: "/resume/" },
  ];
  const renderCommands = (query = "") => {
    const normalizedQuery = query.toLowerCase().trim();
    const matches = commands.filter((command) =>
      `${command.label} ${command.description}`.toLowerCase().includes(normalizedQuery),
    );
    list.innerHTML = matches.length
      ? matches.map((command) => `<a class="command-item" href="${escapeHtml(command.href)}"><span>${escapeHtml(command.label)}</span><small>${escapeHtml(command.description)}</small></a>`).join("")
      : '<p class="command-empty">No matching pages or items.</p>';
  };
  renderCommands();
  input.addEventListener("input", () => renderCommands(input.value));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && dialog.open) {
      dialog.close();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (!dialog.open) dialog.showModal();
      input.value = "";
      renderCommands();
      input.focus();
    }
  });
}

function organizeClosingSections() {
  const main = document.querySelector("main#main-content, main.page-main, main");
  if (!main) return;

  const reviews = main.querySelector("[data-reviews]");
  const faq = main.querySelector("#faq-section");
  const contact = main.querySelector("#contact-section");

  // Keep the closing order consistent wherever these shared sections exist:
  // FAQ -> contact CTA ("Have a problem to solve?") -> reviews -> footer.
  [faq, contact, reviews].filter(Boolean).forEach((section) => main.append(section));
}

const USE_ANIMATIONS_BASE = "https://useanimations.com/icons/";
let useAnimationsPlayerPromise;
function loadUseAnimationsPlayer() {
  if (window.lottie?.loadAnimation) return Promise.resolve(window.lottie);
  if (useAnimationsPlayerPromise) return useAnimationsPlayerPromise;
  useAnimationsPlayerPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/lottie-web@5.13.0/build/player/lottie_light.min.js";
    script.async = true;
    script.onload = () => window.lottie?.loadAnimation ? resolve(window.lottie) : reject(new Error("Lottie player did not initialize"));
    script.onerror = () => reject(new Error("Lottie player could not be loaded"));
    document.head.append(script);
  });
  return useAnimationsPlayerPromise;
}

function mountUseAnimation(element, iconName, interaction = "click-toggle") {
  if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve(null);
  return loadUseAnimationsPlayer().then((player) => {
    const animation = player.loadAnimation({
      container: element,
      renderer: "svg",
      loop: false,
      autoplay: false,
      path: `${USE_ANIMATIONS_BASE}${iconName}.json`,
      rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true },
    });
    animation.addEventListener("DOMLoaded", () => element.classList.add("is-loaded"));
    animation.addEventListener("data_failed", () => element.classList.remove("is-loaded"));
    if (interaction === "hover-replay") {
      const replay = () => animation.goToAndPlay(0, true);
      element.addEventListener("pointerenter", replay, { passive: true });
      element.addEventListener("focus", replay);
    }
    return animation;
  }).catch((error) => {
    element.classList.remove("is-loaded");
    console.warn(`Animated icon "${iconName}" unavailable; keeping its static fallback.`, error);
    return null;
  });
}

function initShell() {
  const header = document.querySelector("#site-header");
  const footer = document.querySelector("#site-footer");
  if (header) header.innerHTML = renderHeader();
  if (footer) footer.innerHTML = renderFooter();
  organizeClosingSections();

  const siteHeader = document.querySelector(".site-header");
  const setThemeColor = () => {
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = getComputedStyle(document.body).getPropertyValue("--color-bg").trim();
  };
  const themePreference = window.matchMedia("(prefers-color-scheme: dark)");
  const readThemeMode = () => {
    try {
      const value = localStorage.getItem("jcs_theme_mode");
      return value === "light" || value === "dark" ? value : "system";
    } catch { return "system"; }
  };
  let themeMode = readThemeMode();
  const resolvedTheme = (mode) => mode === "system" ? (themePreference.matches ? "dark" : "light") : mode;
  const applyThemeMode = (mode, persist = true) => {
    themeMode = mode;
    const root = document.documentElement;
    root.dataset.themeMode = mode;
    root.dataset.theme = resolvedTheme(mode);
    if (persist) {
      try { mode === "system" ? localStorage.removeItem("jcs_theme_mode") : localStorage.setItem("jcs_theme_mode", mode); } catch {}
    }
    setThemeColor();
    document.querySelectorAll(".theme-toggle").forEach((btn) => {
      const activeTheme = root.dataset.theme;
      const label = activeTheme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      btn.setAttribute("aria-pressed", String(mode !== "system"));
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.innerHTML = themeIcon(activeTheme);
    });
  };
  let themeTransitionRunning = false;
  applyThemeMode(themeMode, false);
  const onSystemThemeChange = () => {
    if (themeMode === "system") applyThemeMode("system", false);
  };
  if (themePreference.addEventListener) themePreference.addEventListener("change", onSystemThemeChange);
  else if (themePreference.addListener) themePreference.addListener(onSystemThemeChange);
  const updateHeader = () => siteHeader?.classList.toggle("is-condensed", window.scrollY > 24);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const menuToggle = siteHeader?.querySelector(".menu-toggle");
  const menu = siteHeader?.querySelector(".nav-menu");
  let menuAnimation = null;
  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !menu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    if (menuAnimation) {
      menuAnimation.setDirection(isOpen ? 1 : -1);
      menuAnimation.play();
    }
    menuToggle.setAttribute("aria-label", isOpen ? "Close page navigation" : "Open page navigation");
    menu.inert = !isOpen;
    siteHeader.classList.toggle("menu-open", isOpen);
  };
  const sideMq = matchMedia("(min-width: 1100px)");
  const syncSide = () => { if (!menu) return; if (sideMq.matches) menu.inert = false; else if (!siteHeader.classList.contains("menu-open")) menu.inert = true; };
  sideMq.addEventListener("change", syncSide); syncSide();
  const menuIcon = menuToggle?.querySelector('[data-ua-icon="menu"]');
  if (menuIcon) mountUseAnimation(menuIcon, "menu").then((animation) => {
    menuAnimation = animation;
    if (animation && menuToggle?.getAttribute("aria-expanded") === "true") {
      animation.setDirection(1);
      animation.play();
    }
  });
  menuToggle?.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  menu?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenuOpen(false);
  });
  document.addEventListener("pointerdown", (event) => {
    if (menuToggle?.getAttribute("aria-expanded") !== "true") return;
    if (menu?.contains(event.target) || menuToggle?.contains(event.target)) return;
    setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuToggle?.getAttribute("aria-expanded") !== "true") return;
    setMenuOpen(false);
    menuToggle.focus();
  });

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest(".theme-toggle");
    if (!toggle) return;
    const nextMode = resolvedTheme(themeMode) === "dark" ? "light" : "dark";
    const nextTheme = resolvedTheme(nextMode);
    const root = document.documentElement;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition !== "function" || prefersReducedMotion || themeTransitionRunning) {
      applyThemeMode(nextMode);
      return;
    }

    const bounds = toggle.getBoundingClientRect();
    const originX = bounds.left + bounds.width / 2;
    const originY = bounds.top + bounds.height / 2;
    const radius = Math.hypot(
      Math.max(originX, window.innerWidth - originX),
      Math.max(originY, window.innerHeight - originY),
    );
    root.style.setProperty("--theme-transition-x", `${originX}px`);
    root.style.setProperty("--theme-transition-y", `${originY}px`);
    root.style.setProperty("--theme-transition-radius", `${radius}px`);
    themeTransitionRunning = true;
    root.classList.add("is-theme-switching");
    const clearTransitionState = () => {
      themeTransitionRunning = false;
      root.classList.remove("is-theme-switching");
      root.style.removeProperty("--theme-transition-x");
      root.style.removeProperty("--theme-transition-y");
      root.style.removeProperty("--theme-transition-radius");
    };
    let transition;
    try {
      transition = document.startViewTransition(() => applyThemeMode(nextMode));
    } catch (error) {
      clearTransitionState();
      applyThemeMode(nextMode);
      console.warn("Theme view transition failed; applying the theme without animation.", error);
      return;
    }
    transition.finished.then(clearTransitionState, clearTransitionState);
  });

  document.querySelector(".next-section-btn")?.addEventListener("click", () => {
    const sections = [...document.querySelectorAll("section.container, .section, #about-section, #workstation-specs, #portfolio-section, #faq-section, #contact-section")];
    const scrollPos = window.scrollY + 120;
    const nextSection = sections.find((sec) => sec.offsetTop > scrollPos) || sections[0];
    if (nextSection) {
      window.scrollTo({
        top: nextSection.offsetTop - 80,
        behavior: "smooth"
      });
    }
  });

  initStaticIcons();
  initCommandPalette();
  initAuroraEffects();
  initQuickNavigation();
}

function initQuickNavigation() {
  if (document.querySelector("[data-quick-navigation]")) return;
  const isHomePage = document.body?.dataset.page === "home";
  const floatingNav = document.createElement("div");
  floatingNav.className = `floating-navigation${isHomePage ? " has-section-links" : ""}`;
  floatingNav.dataset.quickNavigation = "";
  floatingNav.innerHTML = `
    <button class="back-to-top" type="button" data-back-to-top aria-label="Back to top" title="Back to top">
      <svg class="icon icon-20" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="/img/icons.svg#arrow-up"></use></svg>
    </button>
    ${isHomePage ? renderQuickNavigation() : ""}`;
  document.body.append(floatingNav);
  const button = floatingNav.querySelector("[data-back-to-top]");
  // Keep the floating control out of the way at the top; reveal after the visitor scrolls.
  const updateBackToTopVisibility = () => {
    const shouldShow = window.scrollY > Math.max(180, window.innerHeight * 0.22);
    button.hidden = !shouldShow;
    floatingNav.classList.toggle("back-to-top-visible", shouldShow);
  };
  window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
  window.addEventListener("resize", updateBackToTopVisibility, { passive: true });
  updateBackToTopVisibility();

  const updateConsentOffset = () => {
    const consent = document.querySelector(".cookie-consent-banner");
    if (!consent) {
      floatingNav.style.removeProperty("--quick-navigation-bottom");
      return;
    }
    const consentBounds = consent.getBoundingClientRect();
    const consentIsFixed = getComputedStyle(consent).position === "fixed";
    if (!consentIsFixed && (consentBounds.top >= window.innerHeight || consentBounds.bottom <= 0)) {
      floatingNav.style.removeProperty("--quick-navigation-bottom");
      return;
    }
    const offset = window.innerHeight - consentBounds.top + 16;
    floatingNav.style.setProperty("--quick-navigation-bottom", `${Math.ceil(offset)}px`);
  };
  const consentResizeObserver = typeof ResizeObserver !== "undefined"
    ? new ResizeObserver(updateConsentOffset)
    : null;
  const syncConsentOffset = () => {
    const consent = document.querySelector(".cookie-consent-banner");
    consentResizeObserver?.disconnect();
    if (consent) consentResizeObserver?.observe(consent);
    updateConsentOffset();
  };
  new MutationObserver(syncConsentOffset).observe(document.body, { childList: true });
  window.addEventListener("resize", updateConsentOffset, { passive: true });
  window.addEventListener("scroll", updateConsentOffset, { passive: true });
  syncConsentOffset();

  button.addEventListener("click", () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) window.scrollTo(0, 0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function hashScrollDelta() {
  if (!window.location.hash) return null;
  let target = null;
  try { target = document.getElementById(decodeURIComponent(window.location.hash.slice(1))); } catch {}
  if (!target) return null;
  const headingId = target.getAttribute("aria-labelledby");
  const scrollTarget = (headingId && document.getElementById(headingId)) || target.querySelector("h1, h2, h3") || target;
  const header = document.querySelector(".site-header");
  const pinned = header && ["fixed", "sticky"].includes(getComputedStyle(header).position);
  const headerBottom = pinned ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  return scrollTarget.getBoundingClientRect().top - headerBottom - 16;
}

function alignLocationHash() {
  const delta = hashScrollDelta();
  if (delta === null || Math.abs(delta) < 3) return;
  window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: "instant" });
}

function scheduleHashAlignment() {
  if (!window.location.hash) return;
  let done = false;
  let timer = 0;
  const events = ["wheel", "touchstart", "keydown", "pointerdown"];
  const stop = () => {
    if (done) return;
    done = true;
    window.clearInterval(timer);
    events.forEach((ev) => window.removeEventListener(ev, stop));
  };
  // The page keeps shifting for a moment (skeletons -> real reviews, reveal layers, images, fonts).
  // Keep the target pinned under the header until it settles or the visitor scrolls on their own.
  const start = () => {
    alignLocationHash();
    events.forEach((ev) => window.addEventListener(ev, stop, { passive: true }));
    const began = performance.now();
    let calm = 0;
    timer = window.setInterval(() => {
      const delta = hashScrollDelta();
      if (delta === null || performance.now() - began > 5000) return stop();
      if (Math.abs(delta) >= 3) { calm = 0; alignLocationHash(); }
      else if (++calm >= 12) stop();
    }, 100);
  };
  if (document.readyState === "complete") window.setTimeout(start, 120);
  else window.addEventListener("load", () => window.setTimeout(start, 120), { once: true });
}

function initAuroraEffects() {
  if (!document.querySelector(".aurora-background")) return;
  document.documentElement.classList.toggle("page-hidden", document.hidden);
  document.addEventListener("visibilitychange", () => {
    document.documentElement.classList.toggle("page-hidden", document.hidden);
  });
}

function initGameFilters() {
  const library = document.querySelector(".game-library-content");
  const filters = document.querySelector(".game-filter-list");
  if (!library || !filters) return;

  const applyFilter = (button) => {
    const selected = button.dataset.gameFilter;
    library.dataset.filter = selected;
    filters.querySelectorAll("[data-game-filter]").forEach((filter) => {
      const isActive = filter === button;
      filter.classList.toggle("is-active", isActive);
      filter.setAttribute("aria-pressed", String(isActive));
    });
    library.querySelectorAll("[data-game-group]").forEach((group) => {
      const platform = group.dataset.gameGroup;
      group.hidden = selected !== "All" && platform !== selected;
    });
  };

  const defaultFilter = filters.querySelector('[data-game-filter="All"]');
  if (defaultFilter) applyFilter(defaultFilter);
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-game-filter]");
    if (button) applyFilter(button);
  });
}

function renderStoreCard(store, visible = false) {
  const imagePath = String(store.image || "").trim();
  const image = imagePath && !/^(?:[a-z][a-z\\d+.-]*:|[/\\\\]{2})/i.test(imagePath)
    ? `<img class="store-image" src="${escapeHtml(imagePath)}" alt="${escapeHtml(store.name)}" loading="lazy" decoding="async">`
    : `<div class="store-image-placeholder" aria-hidden="true">${iconSvg("package", 24)}<span>Product image placeholder</span></div>`;
  const url = /^https?:\/\//i.test(String(store.url || "").trim()) ? String(store.url).trim() : "";
  const platform = escapeHtml(store.platform);
  const storeLink = url
    ? `<a class="button button-secondary" href="${escapeHtml(url)}" target="_blank" rel="sponsored noopener noreferrer">View on ${platform} ${iconSvg("external-link")}</a>`
    : `<span class="button button-secondary button-disabled">View on ${platform} ${iconSvg("external-link")}</span>`;
  return `
    <article class="store-card${store.featured ? " store-card-featured" : ""} reveal reveal-tile${visible ? " is-visible" : ""}" id="store-${escapeHtml(store.id)}" data-store-id="${escapeHtml(store.id)}">
      <span class="sponsored-tag">${iconSvg("shield-check")}<span>Sponsored link</span></span>
      ${image}
      <span class="platform-badge">${platform}</span>
      <span class="category-tag">${escapeHtml(store.category)}</span>
      <h3>${iconSvg("tag", 24)}<span>${escapeHtml(store.name)}</span></h3>
      <p>${escapeHtml(store.reason)}</p>
      <p class="price">Check current price</p>
      ${storeLink}
    </article>`;
}

function renderProductCard(product, index, mode) {
  const screenshotCards = (product.screenshots || []).map((screenshot) => screenshot.src
    ? `<img class="screenshot-placeholder" src="${escapeHtml(screenshot.src)}" alt="${escapeHtml(screenshot.label)}" loading="lazy" decoding="async">`
    : `<div class="screenshot-placeholder">${escapeHtml(screenshot.label)}</div>`).join("");
  const features = (product.features || []).map((feature) => `<li>${escapeHtml(feature)}</li>`).join("");
  const heading = `<div><span class="category-tag">${iconSvg("package", 24)}${escapeHtml(product.category || "")}</span><h3>${escapeHtml(product.name)}</h3><p>${escapeHtml(product.description || "")}</p></div>`;
  const demo = `<a class="button button-secondary" href="${escapeHtml(product.demoUrl || "#")}" target="_blank" rel="noopener noreferrer">${iconSvg("download")}Download Demo</a>`;
  const buy = `<button class="button buy-button" type="button" data-product-id="${escapeHtml(product.id)}">${iconSvg("message-circle")}Inquire / Buy</button>`;
  if (mode === "shop") {
    return `
      <article class="product-detail reveal" id="${index === 0 ? "featured-app" : `product-${escapeHtml(product.id)}`}" >
        <div class="product-detail-main">
          ${heading}
          <ul class="feature-list">${features}</ul>
          <p class="price">${escapeHtml(product.price || "")}</p>
          <p class="placeholder-label">${escapeHtml(product.demoNote || "")}</p>
          <p class="terms-note">${escapeHtml(product.terms || "")}</p>
          <div class="card-actions">${demo}${buy}</div>
        </div>
        <div class="product-detail-aside">
          <p class="filter-label">Screenshots</p>
          <div class="product-screenshots">${screenshotCards}</div>
          <p class="payment-note">${escapeHtml(product.paymentDetails || "")}</p>
        </div>
      </article>`;
  }
  return `
    <article class="product-card card reveal">
      ${heading}
      <p class="price">${escapeHtml(product.price || "")}</p>
      <p class="placeholder-label">${escapeHtml(product.demoNote || "")}</p>
      <div class="card-actions">${demo}${buy}</div>
    </article>`;
}

function renderBuyDialog() {
  return `
    <dialog class="modal" id="buy-modal" aria-labelledby="buy-title">
      <section class="modal-card">
        <div class="modal-heading"><div><p class="eyebrow">Purchase enquiry</p><h2 id="buy-title">Buy product</h2></div><button class="modal-close" type="button" aria-label="Close purchase details">×</button></div>
        <p id="buy-description"></p>
        <ol class="buy-steps">
          <li>Use the Contact page to send a professional enquiry through LinkedIn.</li>
          <li>Confirm the device, license, current price, and delivery details.</li>
          <li>Arrange payment using the confirmed method.</li>
          <li>Receive the full copy and license information.</li>
        </ol>
        <div class="button-row"><a class="button button-secondary" id="buy-contact" href="#">Contact page</a></div>
        <p class="payment-note" id="payment-note"></p><p class="terms-note" id="terms-note"></p>
      </section>
    </dialog>`;
}

function initProducts() {
  const productLists = document.querySelectorAll("[data-product-list]");
  if (!productLists.length) return;
  productLists.forEach((productList) => {
    const mode = productList.dataset.productList;
    productList.innerHTML = (mode === "home" ? products.slice(0, 1) : products)
      .map((product, index) => renderProductCard(product, index, mode)).join("");
  });
  document.body.insertAdjacentHTML("beforeend", renderBuyDialog());
  const modal = document.querySelector("#buy-modal");
  const closeButton = modal.querySelector(".modal-close");
  document.querySelectorAll(".buy-button").forEach((button) => {
    button.addEventListener("click", () => {
      const product = products.find((item) => item.id === button.dataset.productId);
      if (!product) return;
      const message = `Hello Jolan, I'm interested in ${product.name}. Please send me the details.`;
      const encodedMessage = encodeURIComponent(message);
      modal.querySelector("#buy-title").textContent = `Buy ${product.name}`;
      modal.querySelector("#buy-description").textContent = `Current listed price: ${product.price}.`;
      modal.querySelector("#buy-contact").href = `/contact/?product=${encodeURIComponent(product.id)}`;
      modal.querySelector("#payment-note").textContent = `Payment: ${product.paymentDetails}`;
      modal.querySelector("#terms-note").textContent = `Terms: ${product.terms}`;
      modal.showModal();
      closeButton.focus();
    });
  });
  closeButton.addEventListener("click", () => modal.close());
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });
}

function renderCollections() {
  const collectionGrid = document.querySelector("#collection-grid");
  if (!collectionGrid) return;
  const storeById = new Map(stores.map((store) => [store.id, store]));
  collectionGrid.innerHTML = collections.map((collection) => {
    const itemNames = collection.itemIds.map((id) => {
      const store = storeById.get(id);
      return store ? `<li><a href="/shop/#store-${escapeHtml(store.id)}">${escapeHtml(store.name)}</a></li>` : "";
    }).join("");
    return `
      <article class="collection-card reveal" id="collection-${escapeHtml(collection.id)}">
        <span class="category-tag">${iconSvg("tag", 24)}Collection</span><h3>${escapeHtml(collection.name)}</h3>
        <p>${escapeHtml(collection.description)}</p><ul class="collection-items">${itemNames}</ul>
        <a class="inline-link" href="/shop/#recommended-picks">Browse related picks</a>
      </article>`;
  }).join("");
}

function initStoreCatalog() {
  const storeGrid = document.querySelector("#store-grid");
  const featuredGrid = document.querySelector("#featured-store-grid");
  if (featuredGrid) featuredGrid.innerHTML = stores.filter((store) => store.featured).slice(0, 6).map(renderStoreCard).join("");
  if (!storeGrid) return;
  const platformFilters = document.querySelector('[data-filter-group="platform"]');
  const categoryFilters = document.querySelector('[data-filter-group="category"]');
  const showMoreButton = document.querySelector("#show-more-stores");
  if (!platformFilters || !categoryFilters || !showMoreButton) return;
  const params = new URLSearchParams(window.location.search);
  const platforms = ["All", "Shopee", "Lazada", "TikTok Shop", "Amazon", "Other"];
  const categories = ["All", "PC parts", "Networking", "Phone accessories", "Tools", "Home", "Other"];
  let selectedPlatform = platforms.includes(params.get("platform")) ? params.get("platform") : "All";
  let selectedCategory = "All";
  let searchText = params.get("q") || "";
  let sortMode = "featured";
  let visibleStoreCount = 12;
  let hasFilteredResults = false;
  const searchInput = document.querySelector("#store-search");
  const sortSelect = document.querySelector("#store-sort");
  const emptyMessage = document.querySelector("#empty-results");
  const renderFilters = (container, options, selected) => {
    container.innerHTML = options.map((option) =>
      `<button class="filter-button" type="button" data-filter="${escapeHtml(option)}" aria-pressed="${option === selected}">${escapeHtml(option)}</button>`,
    ).join("");
  };
  renderFilters(platformFilters, platforms, selectedPlatform);
  renderFilters(categoryFilters, categories, selectedCategory);
  if (searchInput) searchInput.value = searchText;

  const renderResults = () => {
    const filtered = stores.filter((store) => {
      const matchesPlatform = selectedPlatform === "All" || store.platform === selectedPlatform;
      const matchesCategory = selectedCategory === "All" || store.category === selectedCategory;
      const searchable = `${store.name} ${store.reason} ${store.category} ${store.platform}`.toLowerCase();
      return matchesPlatform && matchesCategory && searchable.includes(searchText.toLowerCase());
    });
    const sorted = [...filtered].sort((a, b) => {
      if (sortMode === "newest") return String(b.addedAt || "").localeCompare(String(a.addedAt || "")) || a.name.localeCompare(b.name);
      if (sortMode === "az") return a.name.localeCompare(b.name);
      return Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name);
    });
    storeGrid.innerHTML = sorted.slice(0, visibleStoreCount).map((store) => renderStoreCard(store, hasFilteredResults)).join("");
    showMoreButton.hidden = sorted.length <= visibleStoreCount;
    if (emptyMessage) emptyMessage.hidden = sorted.length !== 0;
    const hashTarget = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    hashTarget?.scrollIntoView({ block: "start" });
  };
  const bindFilterGroup = (container, group) => {
    container.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-filter]");
      if (!button) return;
      if (group === "platform") selectedPlatform = button.dataset.filter;
      else selectedCategory = button.dataset.filter;
      hasFilteredResults = true;
      container.querySelectorAll("button[data-filter]").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      visibleStoreCount = 12;
      renderResults();
    });
  };
  bindFilterGroup(platformFilters, "platform");
  bindFilterGroup(categoryFilters, "category");
  searchInput?.addEventListener("input", () => {
    searchText = searchInput.value.trim();
    hasFilteredResults = true;
    visibleStoreCount = 12;
    renderResults();
  });
  sortSelect?.addEventListener("change", () => {
    sortMode = sortSelect.value;
    hasFilteredResults = true;
    visibleStoreCount = 12;
    renderResults();
  });
  showMoreButton.addEventListener("click", () => {
    visibleStoreCount += 12;
    hasFilteredResults = true;
    renderResults();
  });
  renderResults();
}

function initContactForm() {
  // Public contact is routed through LinkedIn; no personal email or phone is embedded here.
}

/* --- Dynamic products.json loader & demo modal handling --- */

async function loadDynamicProductsGrid() {
  // Ensure there's a container; create one if missing
  let container = document.getElementById("dynamic-shop-grid");
  if (!container) {
    const picksSection = document.getElementById("recommended-picks") || document.querySelector("section[aria-labelledby='picks-title']");
    if (picksSection) {
      container = document.createElement("div");
      container.id = "dynamic-shop-grid";
      container.className = "store-grid catalog-grid";
      container.setAttribute("aria-live", "polite");
      // insert before the existing static store grid if present
      const staticGrid = document.getElementById("store-grid");
      if (staticGrid) picksSection.insertBefore(container, staticGrid);
      else picksSection.appendChild(container);
    }
  }
  if (!container) return;

  try {
    const res = await fetch("/products.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("Failed to fetch products.json");
    const items = await res.json();

    container.innerHTML = items.map((item) => {
      // Parse colSpan from various formats: 6, "6", "span-6", "col-span-6"
      let colSpan = 6;
      if (item.colSpan !== undefined && item.colSpan !== null) {
        const spanStr = String(item.colSpan).toLowerCase().replace(/^(span-|col-span-)/, '');
        const spanNum = parseInt(spanStr, 10);
        if ([4, 6, 8, 12].includes(spanNum)) colSpan = spanNum;
      }
      const spanClass = ` span-${colSpan}`;
      
      const badge = item.badge ? `<span class="category-tag">${escapeHtml(item.badge)}</span>` : "";
      
      // Case-insensitive category check for affiliate handling
      const isAffiliate = item.category && String(item.category).toLowerCase() === 'affiliate' || String(item.category).toLowerCase() === 'curated';
      
      const imagePath = String(item.image || "").trim();
      const imageAlt = item.imageAlt || item.title || "";
      const image = imagePath && !/^(?:[a-z][a-z\\d+.-]*:|[/\\\\]{2})/i.test(imagePath)
        ? `<img class="store-image" src="${escapeHtml(imagePath)}" alt="${escapeHtml(imageAlt)}" loading="lazy" decoding="async" onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';"><div class="store-image-placeholder" aria-hidden="true" style="display:none">${iconSvg("package", 24)}<span>Image not available</span></div>`
        : `<div class="store-image-placeholder" aria-hidden="true">${iconSvg("package", 24)}<span>Product image placeholder</span></div>`;
      
      const heading = `
        <div>
          <h3>${iconSvg("tag", 24)}<span>${escapeHtml(item.title)}</span></h3>
        </div>`;

      const action = item.isDemo
        ? `<button class="button button-secondary demo-launch" type="button" data-demo-id="${escapeHtml(item.id)}" aria-controls="demo-modal">${escapeHtml(item.linkText || "Launch Demo")}</button>`
        : (item.linkUrl && /^https?:\/\//i.test(String(item.linkUrl))
            ? `<a class="button button-secondary" href="${escapeHtml(item.linkUrl)}" target="_blank" rel="${isAffiliate ? 'sponsored ' : ''}noopener noreferrer">${escapeHtml(item.linkText || "View")}</a>`
            : `<span class="button button-secondary button-disabled">${escapeHtml(item.linkText || "View")}</span>`
          );

      return `
        <article id="dynamic-${escapeHtml(item.id)}" class="store-card${spanClass} reveal">
          ${badge}
          ${image}
          ${heading}
          <p class="card-description">${escapeHtml(item.description)}</p>
          <div class="card-actions">${action}</div>
        </article>`;
    }).join("");

    initMotion();
  } catch (err) {
    container.innerHTML = `<p class="empty-results">Could not load dynamic products.</p>`;
    // eslint-disable-next-line no-console
    console.warn("loadDynamicProductsGrid:", err);
  }
}

function demoModalMarkup() {
  return `
  <div id="demo-modal" class="demo-modal" hidden role="dialog" aria-modal="true" aria-label="Webview demo overlay">
    <div class="demo-modal-backdrop" aria-hidden="true"></div>
    <div class="demo-modal-card">
      <header class="demo-frame-header">
        <div class="window-controls" aria-hidden="true"><span class="dot dot-red"></span><span class="dot dot-yellow"></span><span class="dot dot-green"></span></div>
        <div class="demo-url">bebet-kiosk.app/live-preview</div>
        <button class="demo-modal-close button" type="button" aria-label="Close demo">Close</button>
      </header>
      <section class="demo-frame" role="region" aria-label="Device preview frame">
        <div class="device-shell">
          <div class="device-topbar">
            <span class="demo-live-badge">Live</span>
            <ul class="demo-telemetry">
              <li>Active sessions: <strong>3</strong></li>
              <li>Uptime: <strong>00:12:34</strong></li>
              <li>Network: <strong>Online</strong></li>
            </ul>
          </div>
          <div class="device-viewport" aria-hidden="true">
            <div class="kiosk-mock">
              <h4>Bebet Kiosk</h4>
              <p class="kiosk-note">This is an in-browser preview of the kiosk shell. Interaction is simulated for demo purposes.</p>
              <div class="kiosk-actions">
                <button class="button">Start session</button>
                <button class="button button-secondary">End session</button>
                <button class="button button-secondary">Reset kiosk</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>`;
}

function initDemoModalBehavior() {
  if (!document.getElementById("demo-modal")) {
    document.body.insertAdjacentHTML("beforeend", demoModalMarkup());
  }
  const modal = document.getElementById("demo-modal");
  const closeBtnSelector = ".demo-modal-close";

  // Delegated open handler
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest(".demo-launch");
    if (!btn) return;
    const demoId = btn.dataset.demoId;
    showDemoModal(demoId);
  });

  function showDemoModal(demoId) {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.removeAttribute("hidden");
    // Update content if needed per demoId
    const titleEl = modal.querySelector(".demo-url");
    const liveBadge = modal.querySelector(".demo-live-badge");
    if (demoId === "bebet-mobile-kiosk") {
      titleEl.textContent = "bebet-kiosk.app/live-preview";
      liveBadge.textContent = "Live";
      liveBadge.classList.remove("badge-offline");
    } else {
      titleEl.textContent = "preview";
      liveBadge.textContent = "Preview";
    }
    // focus management
    const closeButton = modal.querySelector(closeBtnSelector);
    closeButton?.focus();
  }

  function hideDemoModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("hidden", "");
  }

  // Close on close button or backdrop
  modal.addEventListener("click", (ev) => {
    if (ev.target.closest(closeBtnSelector) || ev.target === modal) hideDemoModal();
  });

  // Close on Escape
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && modal && !modal.hasAttribute("hidden")) hideDemoModal();
  });
}

function initDynamicShopAndDemo() {
  loadDynamicProductsGrid();
  initDemoModalBehavior();
}

/* --- Dynamic projects.json loader for portfolio showcase --- */

async function loadDynamicProjectsGrid() {
  const container = document.getElementById("dynamic-projects-grid");
  if (!container) return;

  try {
    const res = await fetch("/projects.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("Failed to fetch projects.json");
    const projects = await res.json();
    // Keep the archived capstone on the portfolio page, not the homepage carousel.
    const pageProjects = document.body?.dataset.page === "home"
      ? projects.filter((project) => project.title !== "BFAR Estancia")
      : projects;
    const isPortfolioPage = document.body?.dataset.page === "portfolio";
    // Keep the established SK Bangkal opening slide, place ZeroAngler second,
    // and reserve the final slide for the newest club website addition.
    const featuredTitles = isPortfolioPage ? ["SK-Bangkal", "ZeroAngler"] : ["SK-Bangkal"];
    const featured = featuredTitles
      .map((title) => pageProjects.find((project) => project.title === title))
      .filter(Boolean);
    const finalProject = isPortfolioPage
      ? pageProjects.find((project) => project.title === "Saber Badminton Club")
      : null;
    const remaining = pageProjects
      .filter((project) => !featured.includes(project) && project !== finalProject)
      .sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), undefined, { sensitivity: "base" }));
    const orderedProjects = [...featured, ...remaining, ...(finalProject ? [finalProject] : [])];

    const carousel = createProjectCarousel(container);
    carousel.setProjects(orderedProjects);
    container.setAttribute("aria-busy", "false");
  } catch (err) {
    container.setAttribute("aria-busy", "false");
    container.classList.add("project-grid-fallback-active");
    const fallbackTarget = document.getElementById("case-studies")
      ? "#case-studies"
      : document.getElementById("portfolio-section")
        ? "#portfolio-section"
        : "/portfolio/#case-studies";
    container.innerHTML = `<p class="empty-results">Project previews are unavailable right now. <a href="${fallbackTarget}">Browse the project write-ups</a>.</p>`;
    console.warn("loadDynamicProjectsGrid:", err);
  }
}

/* --- Live status and portfolio effects --- */

function initLiveClockAndStatus() {
  const timeEl = document.querySelector("#dock-live-time");
  if (!timeEl) return;

  const updateClock = () => {
    const now = new Date();
    const timeParts = now.toLocaleTimeString("en-US", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).split(" ");
    if (timeParts.length === 2) {
      timeEl.innerHTML = `${timeParts[0]}<br>${timeParts[1]}`;
    }
  };

  updateClock();
  setInterval(updateClock, 1000);
}

function initAnimatedCounters() {
  const counters = document.querySelectorAll("[data-counter-target]");
  if (!counters.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    counters.forEach((el) => {
      el.textContent = el.dataset.counterTarget || "0";
    });
    return;
  }

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.counterTarget, 10) || 0;
    const suffix = el.dataset.counterSuffix || "";
    let current = 0;
    const increment = Math.max(1, Math.ceil(target / 20));
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = `${current}${suffix}`;
    }, 30);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  counters.forEach((counter) => observer.observe(counter));
}

function initFloatingDock() {
  if (document.querySelector(".floating-dock")) return;
  const currentThemeMode = document.documentElement.dataset.themeMode || "system";
  const currentTheme = document.documentElement.dataset.theme || "light";
  const themeLabel = currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  const dockHtml = `
    <aside class="floating-dock" aria-label="Theme toggle and live clock">
      <button class="theme-toggle dock-dot-btn" type="button" aria-pressed="${currentThemeMode !== "system"}" aria-label="${themeLabel}" title="${themeLabel}">
        ${themeIcon(currentTheme)}
      </button>
      <div class="dock-clock-pill-vertical">
        <span class="dock-pin">📍</span>
        <span class="dock-city">Ilo<br>ilo<br><br>Ci<br>ty<br>-<br>PH</span>
        <span class="dock-time-val" id="dock-live-time">07:25<br>PM</span>
      </div>
    </aside>
  `;
  document.body.insertAdjacentHTML("beforeend", dockHtml);
  initLiveClockAndStatus();
}

// v2.2.0
function initConsent(forceOpen = false) {
  const facades = document.querySelectorAll("[data-spotify-facade]");
  const hasSpotifyPlayers = facades.length > 0;
  // First-run consent appears where Spotify is offered; footer preferences work on every page.
  if (!hasSpotifyPlayers && !forceOpen) return;

  const readConsent = () => {
    try {
      const value = localStorage.getItem("jcs_cookie_consent");
      return value === "all" || value === "essential" ? value : null;
    } catch {
      return null;
    }
  };

  const existing = document.querySelector(".cookie-consent-banner");
  if (forceOpen) existing?.remove();
  // Shown once only: after the first visit Spotify simply stays blocked until the footer "Media preferences" is used.
  let seen = false;
  try { seen = localStorage.getItem("jcs_consent_seen") === "1"; } catch {}
  if ((!readConsent() && !seen) || forceOpen) {
    try { localStorage.setItem("jcs_consent_seen", "1"); } catch {}
    if (!document.querySelector(".cookie-consent-banner")) {
      document.body.insertAdjacentHTML("beforeend", `
        <aside class="cookie-consent-banner" role="dialog" aria-modal="false" aria-labelledby="cookie-consent-title" aria-describedby="cookie-consent-description">
          <div class="cookie-consent-copy">
            <span class="cookie-consent-eyebrow">YOUR PRIVACY</span>
            <strong id="cookie-consent-title">Spotify media preferences</strong>
            <p id="cookie-consent-description">Spotify stays blocked until you allow it. Change this any time in the footer.</p>
          </div>
          <div class="cookie-consent-actions">
            <button type="button" class="button button-secondary" data-cookie-choice="essential">Keep blocked</button>
            <button type="button" class="button" data-cookie-choice="all">Allow Spotify</button>
          </div>
        </aside>`);
      requestAnimationFrame(() => {
        document.querySelector(".cookie-consent-banner [data-cookie-choice='essential']")?.focus({ preventScroll: true });
      });
    }
  }
}

function handleCookieConsentClick(event) {
  const choice = event.target.closest("[data-cookie-choice]");
  if (choice) {
    const value = choice.dataset.cookieChoice === "all" ? "all" : "essential";
    try { localStorage.setItem("jcs_cookie_consent", value); } catch {}
    document.querySelector(".cookie-consent-banner")?.remove();
    if (value === "all") {
      loadSpotifyEmbeds();
    } else {
      document.querySelectorAll("[data-spotify-facade] iframe").forEach((frame) => {
        const facade = frame.parentElement;
        frame.remove();
        facade.textContent = "Spotify players are blocked. Open Media preferences to allow them.";
      });
    }
    return;
  }

  if (event.target.closest("[data-open-cookie-preferences]")) {
    initConsent(true);
  }
}

document.addEventListener("click", handleCookieConsentClick);
function loadSpotifyEmbeds() {
  document.querySelectorAll("[data-spotify-facade]").forEach((facade, index) => {
    if (facade.querySelector("iframe")) return;
    const src = facade.dataset.spotifySrc;
    if (!src) return;
    const iframe = document.createElement("iframe");
    iframe.className = "spotify-player";
    iframe.title = `Spotify Playlist ${index + 1}`;
    iframe.width = "100%";
    iframe.height = "352";
    iframe.loading = "lazy";
    iframe.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture");
    iframe.setAttribute("allowfullscreen", "");
    iframe.src = src;
    facade.replaceChildren(iframe);
  });
}

function initSpotifyFacades() {
  let consent = "essential";
  try { consent = localStorage.getItem("jcs_cookie_consent") || "essential"; } catch {}
  if (consent === "all") loadSpotifyEmbeds();
}

function initGlobalMediaCoordinator() {
  let currentActiveMedia = null;

  // Global capture listener for audio and video play events
  document.addEventListener("play", (event) => {
    const activeMedia = event.target;
    if (activeMedia && (activeMedia.tagName === "AUDIO" || activeMedia.tagName === "VIDEO")) {
      document.querySelectorAll("audio, video").forEach((media) => {
        if (media !== activeMedia && !media.paused) {
          media.pause();
        }
      });
      currentActiveMedia = activeMedia;
    }
  }, true);

  // Pause playback when leaving or hiding the browser tab
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && currentActiveMedia && !currentActiveMedia.paused) {
      currentActiveMedia.pause();
    }
  });
}


function initImageProtection() {
  // Discourage casual image extraction (right-click menus, long-press callouts and dragging).
  // This is a deterrent only; browsers cannot prevent screenshots or all forms of copying.
  document.addEventListener("contextmenu", (event) => {
    if (event.target.closest?.("img, picture")) event.preventDefault();
  });
  document.addEventListener("dragstart", (event) => {
    if (event.target.closest?.("img, picture")) event.preventDefault();
  });
  document.querySelectorAll("img").forEach((img) => {
    img.draggable = false;
    img.setAttribute("draggable", "false");
  });
}

const runModule = () => {
  window.addEventListener("hashchange", alignLocationHash);
  try { initShell(); } catch (e) { console.error("initShell error:", e); }
  try { initImageProtection(); } catch (e) { console.error("initImageProtection error:", e); }
  try { initContactForm(); } catch (e) { console.error("initContactForm error:", e); }
  try { initGameFilters(); } catch (e) { console.error("initGameFilters error:", e); }
  let projectLoad = Promise.resolve();
  try { projectLoad = loadDynamicProjectsGrid(); } catch (e) { console.error("loadDynamicProjectsGrid error:", e); }
  try { initAnimatedCounters(); } catch (e) { console.error("initAnimatedCounters error:", e); }
  try { initConsent(); } catch (e) { console.error("initConsent error:", e); }
  try { initSpotifyFacades(); } catch (e) { console.error("initSpotifyFacades error:", e); }
  try { initGlobalMediaCoordinator(); } catch (e) { console.error("initGlobalMediaCoordinator error:", e); }
  import("./microinteractions.js?v=1.0.5").then(({ initHighCraftInteractions }) => initHighCraftInteractions()).catch((error) => {
    console.error("Could not load high-craft interactions.", error);
  });
  Promise.all([projectLoad, document.fonts?.ready].filter(Boolean)).then(scheduleHashAlignment);
  import("./fx.js").then(({ initMotion }) => initMotion()).catch(() => {
    console.warn("Motion module could not be loaded.");
  });
  import("./lively.js?v=5.8.0").catch((error) => {
    console.error("Could not load interactive page enhancements.", error);
  });
  import("./lights.js?v=1.0.0").catch(() => {});
  import("./flair.js?v=1.1.0").catch(() => {});
  import("./theme.js?v=11.1.0").catch((error) => {
    console.error("Could not load the color palette switcher.", error);
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", runModule);
} else {
  runModule();
}
