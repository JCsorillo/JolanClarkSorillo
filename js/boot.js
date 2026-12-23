/* boot.js v8.4.2 — system appearance by default; explicit Light/Dark overrides only. */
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
