/* lights.js v1.0.0 — lamp "off" mode: the site goes dark and a flashlight follows the pointer.
   Touch screens get a reading light that follows your scroll (drag to aim it). Resets each visit. */
(() => {
"use strict";
if (window.__jcsLights) return;
const KEY = "jcs_lights";
const root = document.documentElement;
const coarse = window.matchMedia("(pointer: coarse)");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
let on = true, overlay = null, button = null, raf = 0, hideTimer = 0;
let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, touching = false, lastTouch = 0;

const read = () => { try { return sessionStorage.getItem(KEY) !== "off"; } catch { return true; } };
const write = v => { try { v ? sessionStorage.removeItem(KEY) : sessionStorage.setItem(KEY, "off"); } catch {} };
const radius = () => coarse.matches ? Math.max(130, Math.min(innerWidth * 0.6, 240)) : 190;
const home = () => { tx = innerWidth / 2; ty = innerHeight * 0.42; };

function build() {
  if (overlay) return;
  overlay = document.createElement("div");
  overlay.className = "lights-overlay";
  overlay.setAttribute("aria-hidden", "true");
  button = document.createElement("button");
  button.type = "button";
  button.className = "lights-switch";
  button.textContent = "Turn the lights on";
  button.addEventListener("click", () => set(true));
  document.body.append(overlay, button);
}
function paint() {
  if (!overlay) return;
  const r = radius();
  overlay.style.setProperty("--fl-x", x.toFixed(1) + "px");
  overlay.style.setProperty("--fl-y", y.toFixed(1) + "px");
  overlay.style.setProperty("--fl-r", r + "px");
}
function tick() {
  raf = 0;
  if (!on) {
    if (coarse.matches && !touching && Date.now() - lastTouch > 1400) home();
    const k = reduce.matches ? 1 : 0.18;
    x += (tx - x) * k; y += (ty - y) * k;
    paint();
    if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4 || (coarse.matches && !touching)) raf = requestAnimationFrame(tick);
  }
}
function kick() { if (!on && !raf) raf = requestAnimationFrame(tick); }

function set(next, persist = true) {
  on = next;
  if (persist) write(on);
  build();
  root.dataset.lights = on ? "on" : "off";
  if (!on) { if (!coarse.matches) { tx = x; ty = y; } else home(); x = tx; y = ty; paint(); kick(); }
  window.dispatchEvent(new CustomEvent("jcs:lights", { detail: { on } }));
}
window.__jcsLights = { set, isOn: () => on, toggle: () => set(!on) };
window.addEventListener("jcs:lights-toggle", () => set(!on));

window.addEventListener("pointermove", e => {
  if (on || e.pointerType === "touch") return;
  tx = e.clientX; ty = e.clientY; kick();
}, { passive: true });
const touchAim = e => {
  if (on) return;
  const t = e.touches[0]; if (!t) return;
  touching = true; lastTouch = Date.now(); tx = t.clientX; ty = t.clientY; kick();
};
window.addEventListener("touchstart", touchAim, { passive: true });
window.addEventListener("touchmove", touchAim, { passive: true });
window.addEventListener("touchend", () => { touching = false; lastTouch = Date.now(); kick(); }, { passive: true });
window.addEventListener("resize", () => { if (!on) { if (coarse.matches) home(); kick(); } });
window.addEventListener("keydown", e => { if (!on && e.key === "Escape") set(true); });

const init = () => { build(); set(read(), false); };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true }); else init();
})();
