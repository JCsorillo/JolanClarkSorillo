/* boot.js v6.1.1 — resolve system/light/dark and palette before first paint. */
(function () {
  var root = document.documentElement;
  var preference = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function readMode() {
    try {
      // Existing visitors start on the device preference after the Studio redesign.
      // A manual choice remains available from the theme control afterwards.
      if (localStorage.getItem("jcs_studio_preferences_v2") !== "1") {
        // New default: device appearance + the Black & Gold Elegance palette.
        localStorage.setItem("jcs_theme_mode", "system");
        localStorage.removeItem("jcs_accent");
        localStorage.setItem("jcs_studio_preferences_v2", "1");
      }
      var stored = localStorage.getItem("jcs_theme_mode");
      return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    } catch (e) { return "system"; }
  }
  function applyMode() {
    var mode = readMode();
    root.dataset.themeMode = mode;
    root.dataset.theme = mode === "system" ? (preference && preference.matches ? "dark" : "light") : mode;
  }
  try {
    var savedAccent = localStorage.getItem("jcs_accent");
    var validAccent = /^(studio|ocean|sunrise|neon|forest|aurora|rose|gold)$/.test(savedAccent || "");
    root.dataset.accent = validAccent ? savedAccent : "studio";
    root.dataset.palette = validAccent ? "manual" : "auto";
  } catch (e) {
    root.dataset.accent = "studio";
    root.dataset.palette = "auto";
  }
  applyMode();
  if (preference) {
    var onPreferenceChange = function () { if (readMode() === "system") applyMode(); };
    if (preference.addEventListener) preference.addEventListener("change", onPreferenceChange);
    else if (preference.addListener) preference.addListener(onPreferenceChange);
  }
  window.addEventListener("storage", function (event) {
    if (event.key === "jcs_theme_mode" || event.key === "jcs_accent") {
      if (event.key === "jcs_accent") {
        root.dataset.accent = /^(studio|ocean|sunrise|neon|forest|aurora|rose|gold)$/.test(event.newValue || "") ? event.newValue : "studio";
        root.dataset.palette = event.newValue ? "manual" : "auto";
      }
      applyMode();
    }
  });
})();