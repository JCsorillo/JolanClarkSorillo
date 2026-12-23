/* privacy-tools.js — lets visitors reset the choices this site stores in their own browser. */
(() => {
  const status = document.querySelector("[data-privacy-status]");
  const say = (msg) => { if (status) status.textContent = msg; };
  const remove = (keys) => {
    try { keys.forEach((k) => localStorage.removeItem(k)); return true; } catch (e) { return false; }
  };
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-reset-cookie-choice]")) {
      say(remove(["jcs_cookie_consent"]) ? "Spotify media preference reset. You will be asked again the next time a page offers Spotify players." : "Your browser blocks site storage, so there is nothing saved to reset.");
    }
    if (e.target.closest("[data-clear-site-settings]")) {
      say(remove(["theme", "jcs_theme_mode", "jcs_accent","jcs_accent2", "jcs_cookie_consent", "jcs_install_prompt", "jcs_best_bughop", "jcs_best_math", "jcs_vid", "jcs_visit_day", "jcs_review_ts", "jcs_pending_review"]) ? "Saved settings cleared (theme, color, Spotify media preference, install prompt, game best scores, visitor ID)." : "Your browser blocks site storage, so there is nothing saved to clear.");
    }
  });
})();
