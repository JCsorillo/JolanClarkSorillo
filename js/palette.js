/* palette.js — header colour-mix picker. Auto = the mix that suits each page; or pick one for the whole site. */
const PALETTES = [{"id": "ocean", "name": "Ocean Studio", "use": "Portfolio", "c": ["#0e9fbc", "#4f46e5", "#22c55e"]}, {"id": "sunrise", "name": "Market Sunrise", "use": "Shop", "c": ["#f59e0b", "#f43f5e", "#8b5cf6"]}, {"id": "neon", "name": "Neon Arcade", "use": "Leisure", "c": ["#8b5cf6", "#ec4899", "#22d3ee"]}, {"id": "forest", "name": "Forest Calm", "use": "Calm", "c": ["#10b981", "#0ea5a4", "#eab308"]}, {"id": "aurora", "name": "Aurora", "use": "Creative", "c": ["#3b82f6", "#a855f7", "#34d399"]}, {"id": "rose", "name": "Rose Quartz", "use": "Soft", "c": ["#f43f5e", "#fb923c", "#a78bfa"]}, {"id": "gold", "name": "Midnight Gold", "use": "Premium", "c": ["#eab308", "#6366f1", "#06b6d4"]}];
const KEY = "jcs_accent";
const root = document.documentElement;
const AUTO_BY_SEG = (() => {
  const seg = (location.pathname.split("/")[1] || "").replace(/\.html$/, "");
  return seg === "shop" ? "sunrise" : (seg === "entertainment" || seg.indexOf("game") === 0) ? "neon" : "ocean";
})();
const get = () => { try { const v = localStorage.getItem(KEY); return PALETTES.some((p) => p.id === v) ? v : ""; } catch { return ""; } };
const set = (id) => {
  try { id ? localStorage.setItem(KEY, id) : localStorage.removeItem(KEY); } catch { /* storage blocked */ }
  root.dataset.accent = id || AUTO_BY_SEG;
  root.dataset.palette = id ? "manual" : "auto";
  window.dispatchEvent(new CustomEvent("jc:palette", { detail: { id: root.dataset.accent } }));
};
const grad = (c) => `linear-gradient(120deg, ${c[0]}, ${c[1]} 60%, ${c[2]})`;

let menu = null, opener = null;
function build() {
  menu = document.createElement("div");
  menu.className = "pal-menu"; menu.hidden = true; menu.setAttribute("role", "radiogroup"); menu.setAttribute("aria-label", "Color palette");
  const rows = [{ id: "", name: "Auto", use: "Suits each page", c: PALETTES.find((p) => p.id === AUTO_BY_SEG).c }, ...PALETTES];
  menu.innerHTML = "<h2>Color mix</h2>" + rows.map((p) =>
    `<button type="button" class="pal-opt" role="radio" data-pal="${p.id}" aria-checked="false"><span class="pal-sw" style="background:${grad(p.c)}"></span><span class="pal-t"><b>${p.name}</b><small>${p.use}</small></span></button>`).join("");
  document.body.append(menu);
  menu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pal]"); if (!b) return;
    set(b.dataset.pal); mark(); close();
  });
  menu.addEventListener("keydown", (e) => {
    const opts = [...menu.querySelectorAll(".pal-opt")], i = opts.indexOf(document.activeElement);
    if (e.key === "Escape") { close(); opener?.focus(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); opts[(i + 1) % opts.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); opts[(i - 1 + opts.length) % opts.length].focus(); }
  });
  document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target) && !e.target.closest(".pal-btn")) close(); });
  window.addEventListener("resize", close);
}
function mark() {
  const cur = get();
  menu.querySelectorAll(".pal-opt").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.pal === cur)));
}
function open(btn) {
  if (!menu) build();
  mark(); opener = btn; menu.hidden = false;
  const r = btn.getBoundingClientRect(), w = menu.offsetWidth;
  menu.style.top = Math.min(r.bottom + 8, innerHeight - 120) + "px";
  menu.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px";
  btn.setAttribute("aria-expanded", "true");
  (menu.querySelector('[aria-checked="true"]') || menu.querySelector(".pal-opt")).focus();
}
function close() { if (!menu || menu.hidden) return; menu.hidden = true; opener?.setAttribute("aria-expanded", "false"); }

function mount() {
  document.querySelectorAll(".nav-actions").forEach((box) => {
    if (box.querySelector(".pal-btn")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "pal-btn theme-toggle-like"; b.setAttribute("aria-label", "Change color palette");
    b.setAttribute("aria-haspopup", "true"); b.setAttribute("aria-expanded", "false");
    b.innerHTML = "<i aria-hidden=\"true\"></i>";
    b.addEventListener("click", () => (menu && !menu.hidden ? close() : open(b)));
    box.insertBefore(b, box.firstChild);
  });
}
mount();
const mo = new MutationObserver(mount);
mo.observe(document.documentElement, { childList: true, subtree: true });
setTimeout(() => mo.disconnect(), 8000);
