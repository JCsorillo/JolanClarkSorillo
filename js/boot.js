/* boot.js v8.5.0 — system appearance by default; explicit Light/Dark overrides only. */
(function () {
  var root = document.documentElement;
  var preference = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function readMode() {
    try {
      var stored = localStorage.getItem("jcs_theme_mode");
      return stored === "light" || stored === "dark" ? stored : "system";
    } catch (e) { return "system"; }
  }
  function applyMode() {
    var mode = readMode();
    root.dataset.themeMode = mode;
    root.dataset.theme = mode === "system" ? (preference && preference.matches ? "dark" : "light") : mode;
  }
  var valid = /^(signal|forest|aurora|neon|rose|mono)$/;
  try {
    var savedAccent = localStorage.getItem("jcs_accent2");
    root.dataset.accent = valid.test(savedAccent || "") ? savedAccent : "signal";
    root.dataset.palette = savedAccent && valid.test(savedAccent) ? "manual" : "auto";
  } catch (e) {
    root.dataset.accent = "signal";
    root.dataset.palette = "auto";
  }
  // Assigned page palettes (mirrors theme.js PAGE_PRESETS) are applied before first paint so nothing flashes.
  try {
    var seg = (location.pathname.split("/")[1] || "home").replace(/\.html$/, "");
    var assigned = seg === "shop" ? "neon" : (seg === "entertainment" || seg === "game") ? "ocean" :
      /^(home|index|about|portfolio|resume|contact|cics|nisu|legal|privacy|404|admin)$/.test(seg) ? "premium" : "";
    if (assigned) root.dataset.accent = assigned;
  } catch (e) {}
  applyMode();
  if (preference) {
    var onPreferenceChange = function () { if (readMode() === "system") applyMode(); };
    if (preference.addEventListener) preference.addEventListener("change", onPreferenceChange);
    else if (preference.addListener) preference.addListener(onPreferenceChange);
  }
  window.addEventListener("storage", function (event) {
    if (event.key === "jcs_theme_mode" || event.key === "jcs_accent2") {
      if (event.key === "jcs_accent2") {
        root.dataset.accent = valid.test(event.newValue || "") ? event.newValue : "signal";
        root.dataset.palette = event.newValue && valid.test(event.newValue) ? "manual" : "auto";
      }
      applyMode();
    }
  });
})();

// Layout-shaped skeleton on every load; CSS lives in palettes.css. Removed once the page has loaded (min 450ms so it reads as smooth, 3.5s safety cap).
(function () {
  var root = document.documentElement;
  var seg = (location.pathname.split("/")[1] || "home").replace(/\.html$/, "");
  if (seg === "admin") return;
  root.classList.add("jcs-booting");
  var start = Date.now(), done = false;
  function finish() {
    if (done) return; done = true;
    root.classList.add("jcs-boot-done");
    setTimeout(function () { root.classList.remove("jcs-booting", "jcs-boot-done"); }, 450);
  }
  function whenReady() { setTimeout(finish, Math.max(0, 450 - (Date.now() - start))); }
  if (document.readyState === "complete") whenReady(); else window.addEventListener("load", whenReady);
  window.addEventListener("pageshow", function (e) { if (e.persisted) { done = false; finish(); } });
  setTimeout(finish, 3500);
})();
