/* fun-corner.js v1.0.0 — small interactive toys for the Leisure page. No network, nothing stored except the best reaction time. */
(() => {
  "use strict";
  const root = document.querySelector("[data-fun-corner]");
  if (!root) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rand(a.length)];
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const tile = (id, title, hint, body) => {
    const el = document.createElement("article");
    el.className = "fun-tile"; el.id = "fun-" + id;
    el.innerHTML = '<h3>' + title + '</h3><p class="fun-hint">' + hint + '</p>' + body;
    root.append(el); return el;
  };
  function confetti(host) {
    if (reduce) return;
    const colors = ["#ff3ea5", "#22e4ff", "#ffe14d", "#a78bfa", "#34d399"];
    for (let i = 0; i < 28; i++) {
      const p = document.createElement("i"); p.className = "fun-confetti";
      p.style.cssText = "--x:" + (rand(240) - 120) + "px;--y:" + (-60 - rand(140)) + "px;--r:" + rand(540) + "deg;background:" + pick(colors) + ";left:" + (40 + rand(20)) + "%";
      host.append(p); setTimeout(() => p.remove(), 1100);
    }
  }

  /* 1 — Magic 8-ball */
  const answers = ["Yes, ship it.", "Ask again after coffee.", "Without a doubt.", "Cache cleared. Try again.", "Very likely.", "Not today.", "Signs point to yes.", "Better test it first.", "It depends on the deadline.", "Outlook good.", "Reboot it first.", "Don't push on a Friday."];
  const ball = tile("ball", "Magic 8-ball", "Ask a yes or no question, then shake.", '<div class="fun-ball" aria-live="polite"><span>8</span></div><button class="fun-btn" type="button">Shake</button>');
  const ballFace = ball.querySelector(".fun-ball span");
  ball.querySelector("button").addEventListener("click", () => {
    const b = ball.querySelector(".fun-ball"); b.classList.remove("is-shake"); void b.offsetWidth; if (!reduce) b.classList.add("is-shake");
    ballFace.textContent = "…"; setTimeout(() => { ballFace.textContent = pick(answers); }, reduce ? 0 : 500);
  });

  /* 2 — Coin flip */
  const coin = tile("coin", "Coin flip", "Can't decide? Let the coin do it.", '<div class="fun-coin" aria-live="polite">?</div><div class="fun-row"><button class="fun-btn" type="button">Flip</button><span class="fun-tally">Heads 0 · Tails 0</span></div>');
  let h = 0, t = 0;
  coin.querySelector("button").addEventListener("click", () => {
    const c = coin.querySelector(".fun-coin"), heads = Math.random() < .5;
    c.classList.remove("is-flip"); void c.offsetWidth; if (!reduce) c.classList.add("is-flip");
    setTimeout(() => { c.textContent = heads ? "H" : "T"; c.dataset.side = heads ? "h" : "t"; heads ? h++ : t++; coin.querySelector(".fun-tally").textContent = "Heads " + h + " · Tails " + t; }, reduce ? 0 : 450);
  });

  /* 3 — Dice */
  const dice = tile("dice", "Dice roller", "Pick a die and roll.", '<div class="fun-die" aria-live="polite">6</div><div class="fun-row"><button class="fun-btn" type="button" data-d="6">Roll d6</button><button class="fun-btn fun-btn-alt" type="button" data-d="20">Roll d20</button></div>');
  dice.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
    const n = +b.dataset.d, out = dice.querySelector(".fun-die"); let i = 0;
    const final = 1 + rand(n);
    if (reduce) { out.textContent = final; return; }
    const id = setInterval(() => { out.textContent = 1 + rand(n); if (++i > 9) { clearInterval(id); out.textContent = final; if (final === n) confetti(dice); } }, 55);
  }));

  /* 4 — Reaction test */
  const best0 = store.get("jcs_best_reaction");
  const rx = tile("reaction", "Reaction test", "Wait for green, then tap as fast as you can.", '<button class="fun-react is-idle" type="button" aria-live="polite">Tap to start</button><p class="fun-tally" data-best>' + (best0 ? "Best on this device: " + best0 + " ms" : "No best time yet") + "</p>");
  const rb = rx.querySelector(".fun-react");
  let state = "idle", timer = 0, started = 0;
  rb.addEventListener("click", () => {
    if (state === "idle") {
      state = "wait"; rb.className = "fun-react is-wait"; rb.textContent = "Wait for green…";
      timer = setTimeout(() => { state = "go"; started = performance.now(); rb.className = "fun-react is-go"; rb.textContent = "TAP!"; }, 1200 + rand(2800));
    } else if (state === "wait") {
      clearTimeout(timer); state = "idle"; rb.className = "fun-react is-idle"; rb.textContent = "Too soon. Tap to try again";
    } else if (state === "go") {
      const ms = Math.round(performance.now() - started); state = "idle"; rb.className = "fun-react is-idle"; rb.textContent = ms + " ms. Tap to go again";
      const prev = +store.get("jcs_best_reaction") || 99999;
      if (ms < prev) { store.set("jcs_best_reaction", String(ms)); rx.querySelector("[data-best]").textContent = "New best: " + ms + " ms"; confetti(rx); }
    }
  });

  /* 5 — Palette maker */
  const pal = tile("palette", "Palette maker", "Tap a swatch to copy its colour.", '<div class="fun-swatches"></div><div class="fun-row"><button class="fun-btn" type="button">New palette</button><span class="fun-tally" aria-live="polite"></span></div>');
  const sw = pal.querySelector(".fun-swatches"), note = pal.querySelector(".fun-tally");
  const hsl = (h, s, l) => { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return "#" + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join(""); };
  function newPalette() {
    const base = rand(360), set = [[base, 70, 22], [base + 30, 65, 45], [base + 180, 80, 58], [base + 200, 60, 80], [base + 20, 30, 94]];
    sw.replaceChildren(...set.map(([hh, ss, ll]) => { const c = hsl(((hh % 360) + 360) % 360, ss, ll), b = document.createElement("button"); b.type = "button"; b.className = "fun-swatch"; b.style.background = c; b.setAttribute("aria-label", "Copy " + c); b.title = c; b.innerHTML = "<span>" + c + "</span>";
      b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(c); note.textContent = c + " copied"; } catch { note.textContent = c; } }); return b; }));
  }
  pal.querySelector("button.fun-btn").addEventListener("click", newPalette); newPalette();

  /* 6 — Dev fortune */
  const fortunes = ["The bug you can't find is in the line you just said was fine.", "A backup you never tested is a wish.", "Today you will name a variable well. Treasure it.", "Clear cache. Hard reload. Then blame DNS.", "The fastest code is the code you deleted.", "It works on my machine, and that is a start.", "Good commit messages are letters to future you.", "Turn it off and on again. The ancient wisdom endures.", "Your next typo will be in production. Read it twice.", "Slow Wi-Fi builds character and patience."];
  const fo = tile("fortune", "Dev fortune", "A tiny, mostly useful prophecy.", '<p class="fun-fortune" aria-live="polite">Press the button for today\u2019s fortune.</p><button class="fun-btn" type="button">Tell my fortune</button>');
  fo.querySelector("button").addEventListener("click", () => { fo.querySelector(".fun-fortune").textContent = pick(fortunes); });
})();
