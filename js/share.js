/* Shared helpers: toast notification, clipboard copy, and native share sheet with copy fallback. */
let toastEl = null;
let toastTimer = 0;

export function toast(message, tone = "ok") {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "jc-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.append(toastEl);
  }
  toastEl.dataset.tone = tone;
  toastEl.textContent = message;
  // restart the animation even if a toast is already showing
  toastEl.classList.remove("is-on");
  void toastEl.offsetWidth;
  toastEl.classList.add("is-on");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl?.classList.remove("is-on"), 2600);
}

export function copyText(text) {
  // Start the clipboard write synchronously so it still counts as part of the click gesture.
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true, () => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

function legacyCopy(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
  document.body.append(field);
  field.select();
  field.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { /* blocked */ }
  field.remove();
  return ok;
}

/* Call from inside a click handler. Opens the device share sheet when available (Android/iOS),
   always copies the link too, and tells the visitor with a toast. */
export function shareLink({ title, text, url }) {
  const copied = copyText(url);
  let shared = Promise.resolve(false);
  if (typeof navigator.share === "function") {
    try {
      shared = Promise.resolve(navigator.share({ title, text, url })).then(() => true, (err) => (err && err.name === "AbortError" ? "abort" : false));
    } catch { shared = Promise.resolve(false); }
  }
  return Promise.all([copied, shared]).then(([ok, s]) => {
    if (ok) toast("Link copied");
    else if (s === true) toast("Shared");
    else if (s !== "abort") toast("Couldn't copy automatically. Long-press the link to copy.", "warn");
    return { copied: ok, shared: s === true };
  });
}
