/* boot.js — runs first on every page: applies saved theme and colour palette before paint (no flash). */
(function () {
  var theme = null;
  try { theme = localStorage.getItem("theme"); } catch (e) {}
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = theme;
  /* Palettes are 2-3 colour mixes. "Auto" (no saved choice) picks the mix that suits the page:
     shop -> Market Sunrise, leisure pages -> Neon Arcade, everything else -> Ocean Studio. */
  var seg = (location.pathname.split("/")[1] || "").replace(/\.html$/, "");
  var auto = seg === "shop" ? "sunrise" : (seg === "entertainment" || seg.indexOf("game") === 0) ? "neon" : "ocean";
  var accent = auto, manual = false;
  try {
    var a = localStorage.getItem("jcs_accent");
    if (/^(ocean|sunrise|neon|forest|aurora|rose|gold)$/.test(a)) { accent = a; manual = true; }
  } catch (e) {}
  document.documentElement.dataset.accent = accent;
  document.documentElement.dataset.palette = manual ? "manual" : "auto";
})();
