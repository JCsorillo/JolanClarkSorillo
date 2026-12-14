/* modern.js v4.15.0 — small progressive enhancements only. */
(() => {
  const clock = document.querySelector("[data-mx-clock]");
  if (clock) {
    const formatter = new Intl.DateTimeFormat("en-PH", {
      hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Manila",
    });
    const updateClock = () => { clock.textContent = formatter.format(new Date()); };
    updateClock();
    window.setInterval(updateClock, 60_000);
  }

  document.addEventListener("click", (event) => {
    if (!event.target.closest?.("[data-open-cookie-preferences]")) return;
    if (document.querySelector("[data-spotify-facade]")) return;
    window.location.assign("/privacy/#cookies");
  });
})();
