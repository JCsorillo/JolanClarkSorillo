const PALETTES = [
  ["navy", "Navy", "#22d3ee"],
  ["indigo", "Indigo", "#818cf8"],
  ["emerald", "Emerald", "#34d399"],
  ["orange", "Orange", "#fb923c"],
  ["crimson", "Crimson", "#fb7185"],
  ["mono", "Mono", "#9a9aa0"],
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
    // Silent fail if localStorage is blocked
  }
};

function applyAccent(value) {
  document.documentElement.dataset.accent = value;
  document.querySelectorAll(".accent-swatch").forEach((btn) => {
    const selected = btn.dataset.accent === value;
    btn.setAttribute("aria-checked", String(selected));
  });
}

function buildAccentBar() {
  const footerContainer = document.querySelector(".site-footer .container");
  if (!footerContainer || footerContainer.querySelector(".accent-bar")) return;

  const bottomEl = footerContainer.querySelector(".footer-bottom-row") || footerContainer.querySelector(".footer-bottom");
  const bar = document.createElement("div");
  bar.className = "accent-bar";
  bar.setAttribute("role", "radiogroup");
  bar.setAttribute("aria-label", "Site color");

  bar.innerHTML = `
    <span class="accent-bar-label">Site color</span>
    <div class="accent-swatches">
      ${PALETTES.map(([id, name, swatch]) => `
        <button type="button" class="accent-swatch" role="radio" aria-checked="false" data-accent="${id}" aria-label="${name} accent" title="${name}" style="--sw:${swatch};"></button>
      `).join("")}
    </div>
  `;

  bar.addEventListener("click", (event) => {
    const btn = event.target.closest(".accent-swatch");
    if (!btn) return;
    const accent = btn.dataset.accent;
    applyAccent(accent);
    saveAccent(accent);
  });

  if (bottomEl) {
    footerContainer.insertBefore(bar, bottomEl);
  } else {
    footerContainer.append(bar);
  }

  applyAccent(readAccent());
}

applyAccent(readAccent());
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", buildAccentBar, { once: true });
} else {
  buildAccentBar();
}
