/* boot.js — runs first on every page: applies saved theme and accent before paint (no flash). */
(function () {
  var theme = null;
  try { theme = localStorage.getItem("theme"); } catch (e) {}
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;
  var accent = "navy";
  try {
    var a = localStorage.getItem("jcs_accent");
    if (/^(navy|indigo|emerald|orange|crimson|mono)$/.test(a)) accent = a;
  } catch (e) {}
  document.documentElement.dataset.accent = accent;
})();
