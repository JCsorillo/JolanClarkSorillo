const PALETTES = [
  ["navy", "Navy + Cyan", "#22d3ee"],
  ["indigo", "Ink + Indigo", "#818cf8"],
  ["emerald", "Slate + Emerald", "#34d399"],
  ["orange", "Shinobi Orange", "#fb923c"],
  ["crimson", "Crimson", "#fb7185"],
  ["mono", "Classic Mono", "#9a9aa0"],
];
const STORAGE_KEY = "jcs_accent";
const isValid = (value) => PALETTES.some(([name]) => name === value);
const readAccent = () => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isValid(value) ? value : "navy";
  } catch {
    return "navy";
  }
};
const saveAccent = (value) => {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Palette selection remains available when storage is disabled.
  }
};

function applyAccent(value) {
  document.documentElement.dataset.accent = value;
  document.querySelectorAll(".accent-opt").forEach((option) => {
    const selected = option.dataset.accent === value;
    option.setAttribute("aria-checked", String(selected));
    option.tabIndex = selected ? 0 : -1;
  });
}

function buildAccentSwitcher() {
  const actions = document.querySelector(".nav-actions");
  if (!actions || actions.querySelector(".accent-toggle")) return;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "accent-toggle";
  toggle.setAttribute("aria-label", "Change site colors");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-haspopup", "true");
  toggle.innerHTML = '<i aria-hidden="true"></i>';

  const popover = document.createElement("div");
  popover.className = "accent-pop";
  popover.id = "accent-options";
  popover.hidden = true;
  popover.setAttribute("role", "group");
  popover.setAttribute("aria-label", "Site colors");
  toggle.setAttribute("aria-controls", popover.id);
  popover.innerHTML = `<h2>Site colors</h2><div class="accent-grid" role="radiogroup" aria-label="Color palette">${PALETTES.map(([id, name, swatch]) => `<button type="button" class="accent-opt" role="radio" aria-checked="false" tabindex="-1" data-accent="${id}" style="--sw:${swatch}"><i aria-hidden="true"></i><span>${name}</span></button>`).join("")}</div>`;

  const close = (returnFocus = false) => {
    popover.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (returnFocus) toggle.focus();
  };

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    popover.hidden = !popover.hidden;
    toggle.setAttribute("aria-expanded", String(!popover.hidden));
    if (!popover.hidden) popover.querySelector('[aria-checked="true"]')?.focus();
  });

  popover.addEventListener("click", (event) => {
    const option = event.target.closest(".accent-opt");
    if (!option) return;
    applyAccent(option.dataset.accent);
    saveAccent(option.dataset.accent);
  });

  popover.addEventListener("keydown", (event) => {
    const options = [...popover.querySelectorAll(".accent-opt")];
    const currentIndex = options.indexOf(event.target.closest(".accent-opt"));
    if (currentIndex < 0) return;

    let nextIndex;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (currentIndex + 1) % options.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (currentIndex - 1 + options.length) % options.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = options.length - 1;
    else return;

    event.preventDefault();
    const next = options[nextIndex];
    applyAccent(next.dataset.accent);
    saveAccent(next.dataset.accent);
    next.focus();
  });

  document.addEventListener("click", (event) => {
    if (!popover.hidden && !popover.contains(event.target) && event.target !== toggle) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !popover.hidden) close(true);
  });

  actions.prepend(toggle);
  actions.append(popover);
  applyAccent(readAccent());
}

applyAccent(readAccent());
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", buildAccentSwitcher, { once: true });
} else {
  buildAccentSwitcher();
}
