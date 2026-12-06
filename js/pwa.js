/* pwa.js v4.1.0 — registers the service worker and offers "install as app" once. */
(() => {
  const KEY = "jcs_install_prompt";
  const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const secure = location.protocol === "https:" || location.hostname === "localhost";

  if (secure && "serviceWorker" in navigator) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => {}); });
  }
  if (standalone) return;

  let asked = false;
  try { asked = localStorage.getItem(KEY) === "done"; } catch (e) {}
  if (asked) return;

  const remember = () => { try { localStorage.setItem(KEY, "done"); } catch (e) {} };
  let deferred = null;
  let shown = false;

  const ua = navigator.userAgent || "";
  const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const show = (mode) => {
    if (shown) return;
    shown = true;
    const box = document.createElement("aside");
    box.className = "mx-install";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Install this site as an app");
    const text = mode === "ios"
      ? "Add this site to your home screen: tap Share, then Add to Home Screen."
      : "Install this site as an app for quick access, even offline.";
    box.innerHTML = `<div class="mx-install-copy"><strong>Install as an app</strong><span>${text}</span></div>
      <div class="mx-install-actions">${mode === "ios" ? "" : '<button type="button" class="mx-install-yes">Install</button>'}<button type="button" class="mx-install-no">${mode === "ios" ? "Got it" : "Not now"}</button></div>`;
    document.body.appendChild(box);
    requestAnimationFrame(() => box.classList.add("is-on"));
    const close = () => { remember(); box.classList.remove("is-on"); setTimeout(() => box.remove(), 400); };
    box.querySelector(".mx-install-no").addEventListener("click", close);
    box.querySelector(".mx-install-yes")?.addEventListener("click", async () => {
      if (!deferred) return close();
      try { deferred.prompt(); await deferred.userChoice; } catch (e) {}
      deferred = null;
      close();
    });
  };

  const arm = (mode) => {
    // Ask once, after the visitor has actually looked around a bit.
    let ready = false;
    setTimeout(() => { ready = true; check(); }, 20000);
    const check = () => { if (ready && window.scrollY > 600) show(mode); };
    window.addEventListener("scroll", check, { passive: true });
  };

  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; arm("native"); });
  window.addEventListener("appinstalled", () => { remember(); document.querySelector(".mx-install")?.remove(); });
  if (isIOS && /safari/i.test(ua) && !/crios|fxios/i.test(ua)) arm("ios");
})();
