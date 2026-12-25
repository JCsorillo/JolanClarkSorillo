/* admin.js — private moderation + stats page. The passphrase is checked on the server
   (hashed, rate-limited); nothing secret lives in this file. */
(() => {
  const URL = "https://gngthfsnqsjynribsbsv.supabase.co";
  const KEY = "sb_publishable_pZSQzOHXAmMvZu9GidcdMw_eQvD-u1p";
  const ENDPOINT = URL + "/functions/v1/admin-console";
  const POS_ENDPOINT = URL + "/functions/v1/admin-pos";
  const H = { "Content-Type": "application/json", apikey: KEY };
  const $ = (id) => document.getElementById(id);
  let session = ""; /* Theme preference is resolved consistently by boot.js. */

  const rpc = async (body) => {
    const headers = { ...H };
    if (session) headers["x-admin-session"] = session;
    const target = /^(inv|pos)-/.test(String(body.action)) ? POS_ENDPOINT : ENDPOINT;
    const res = await fetch(target, { method: "POST", headers, body: JSON.stringify(body), cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && session) { session = ""; location.reload(); }
    if (!res.ok) throw new Error(data.error || "Server error " + res.status);
    return data;
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const fmt = (n) => new Intl.NumberFormat("en-PH").format(n || 0);
  const when = (iso) => new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });
  const say = (msg, ok) => { const m = $("adm-msg"); m.textContent = msg || ""; m.className = "msg" + (ok ? " ok" : ""); };
  const confirmAction = (title, copy, yes = "Yes, delete") => new Promise((resolve) => {
    const d = $("adm-confirm");
    if (!d || typeof d.showModal !== "function") { resolve(window.confirm(copy)); return; }
    const confirmButton = $("adm-confirm-yes");
    const requiresHold = /^Delete\\b/i.test(title);
    confirmButton.dataset.holdRequired = String(requiresHold);
    confirmButton.dataset.holdLabel = yes;
    confirmButton.textContent = requiresHold ? "Press and hold to delete" : yes;
    confirmButton.classList.remove("is-holding", "is-hold-ready");
    confirmButton.style.removeProperty("--hold-progress");
    if (!confirmButton.dataset.holdBound) {
      let holdTimer = 0, progressTimer = 0, holdStarted = false, holdReady = false, holdStartAt = 0;
      const clearHold = () => {
        window.clearTimeout(holdTimer); window.clearInterval(progressTimer);
        confirmButton.classList.remove("is-holding", "is-hold-ready");
        confirmButton.style.removeProperty("--hold-progress");
        holdStarted = false; holdReady = false;
        confirmButton.textContent = confirmButton.dataset.holdLabel || "Yes, continue";
      };
      confirmButton.addEventListener("pointerdown", (event) => {
        if (confirmButton.dataset.holdRequired !== "true" || (event.pointerType === "mouse" && event.button !== 0)) return;
        holdStarted = true; holdReady = false; holdStartAt = performance.now();
        confirmButton.classList.add("is-holding");
        confirmButton.setPointerCapture?.(event.pointerId);
        progressTimer = window.setInterval(() => {
          const progress = Math.min(1, (performance.now() - holdStartAt) / 800);
          confirmButton.style.setProperty("--hold-progress", String(progress));
        }, 16);
        holdTimer = window.setTimeout(() => {
          holdReady = true;
          confirmButton.classList.add("is-hold-ready");
          confirmButton.textContent = "Release to confirm";
          window.clearInterval(progressTimer);
        }, 800);
      });
      confirmButton.addEventListener("pointerup", () => {
        if (!holdStarted) return;
        window.clearTimeout(holdTimer); window.clearInterval(progressTimer);
        if (!holdReady) clearHold();
      });
      confirmButton.addEventListener("pointercancel", clearHold);
      confirmButton.addEventListener("lostpointercapture", () => {
        if (holdStarted && !holdReady) clearHold();
      });
      confirmButton.addEventListener("click", (event) => {
        if (confirmButton.dataset.holdRequired === "true" && event.detail !== 0 && !holdReady) {
          event.preventDefault(); event.stopImmediatePropagation(); clearHold(); return;
        }
        clearHold();
      });
      d.addEventListener("close", clearHold);
      confirmButton.dataset.holdBound = "true";
    }
    d.addEventListener("close", () => resolve(d.returnValue === "confirm"), { once: true });
    d.showModal();
  });

  const NS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
  const ICONS = {
    users: '<path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 19v-1.5a3.5 3.5 0 0 0-2.6-3.4M15.5 5.2a3 3 0 0 1 0 5.6"/>',
    eye: '<path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  };
  const icon = (name) => { const w = el("span", "adm-ico"); const s = svg("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }); s.innerHTML = ICONS[name]; w.append(s); return w; };
  let reviews = [], filter = "all", last30 = [];
  let loginPending = false;
  const setLoginLoading = (loading) => {
    const form = $("adm-login"), button = form?.querySelector('button[type="submit"]'), panel = $("adm-login-loading");
    if (panel) panel.hidden = !loading;
    if (button) { button.disabled = loading; button.classList.toggle("is-loading", loading); button.querySelector("span").textContent = loading ? "Verifying access…" : "Unlock console"; }
    if (form) form.setAttribute("aria-busy", String(loading));
  };

  const delta = (now, prev) => {
    const d = el("span", "adm-delta");
    if (prev == null) { d.className = "adm-delta flat"; d.textContent = "Today so far"; return d; }
    const diff = now - prev;
    d.className = "adm-delta " + (diff > 0 ? "" : diff < 0 ? "down" : "flat");
    d.textContent = (diff > 0 ? "▲ +" : diff < 0 ? "▼ " : "• ") + diff + " vs yesterday";
    return d;
  };

  const lineChart = (rows) => {
    const box = $("adm-chart"); box.replaceChildren();
    const W = 640, Hh = 280, L = 34, R = 10, T = 12, B = 26;
    const max = Math.max(4, ...rows.map((r) => r.views));
    const top = Math.ceil(max / 4) * 4;
    const x = (i) => L + (i * (W - L - R)) / (rows.length - 1);
    const y = (v) => T + (Hh - T - B) * (1 - v / top);
    const s = svg("svg", { viewBox: `0 0 ${W} ${Hh}`, preserveAspectRatio: "none" }, box);
    for (let g = 0; g <= 4; g++) { const gy = y((top * g) / 4); svg("line", { class: "grid", x1: L, x2: W - R, y1: gy, y2: gy }, s); const t = svg("text", { class: "ax", x: L - 6, y: gy + 3, "text-anchor": "end" }, s); t.textContent = Math.round((top * g) / 4); }
    [0, 7, 14, 21, 29].forEach((i) => { const t = svg("text", { class: "ax", x: x(i), y: Hh - 8, "text-anchor": i === 0 ? "start" : i === 29 ? "end" : "middle" }, s); t.textContent = rows[i].key.slice(5).replace("-", "/"); });
    const mk = (field, color, fill) => {
      const pts = rows.map((r, i) => [x(i), y(r[field])]);
      const path = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      if (fill) svg("path", { d: path + ` L ${x(rows.length - 1)} ${y(0)} L ${x(0)} ${y(0)} Z`, fill: color, opacity: ".14" }, s);
      svg("path", { d: path, fill: "none", stroke: color, "stroke-width": "2.4", "stroke-linejoin": "round", "stroke-linecap": "round", "vector-effect": "non-scaling-stroke" }, s);
    };
    mk("views", "var(--accent)", true); mk("new", "#a78bfa", false);
    const tip = el("div", "adm-tip"); box.append(tip);
    rows.forEach((r, i) => {
      const hit = svg("circle", { class: "hit", cx: x(i), cy: y(r.views), r: 9, tabindex: "0" }, s);
      svg("circle", { class: "pt", cx: x(i), cy: y(r.views), r: 4, stroke: "var(--accent)" }, s);
      const show = () => { tip.textContent = r.key + ": " + r.views + " views, " + r.new + " new"; tip.style.left = (x(i) / W) * 100 + "%"; tip.style.top = (y(r.views) / Hh) * 100 + "%"; tip.classList.add("on"); };
      hit.addEventListener("mouseenter", show); hit.addEventListener("focus", show); hit.addEventListener("click", show);
      hit.addEventListener("mouseleave", () => tip.classList.remove("on")); hit.addEventListener("blur", () => tip.classList.remove("on"));
    });
  };

  const donut = (list) => {
    const wrap = $("adm-donut"); wrap.replaceChildren();
    const live = list.filter((r) => r.approved).length, wait = list.length - live;
    const avg = list.length ? (list.reduce((a, r) => a + r.rating, 0) / list.length).toFixed(1) : "–";
    const box = el("div", "adm-donut"); const s = svg("svg", { viewBox: "0 0 36 36" }, box);
    const C = 2 * Math.PI * 15.9;
    svg("circle", { cx: 18, cy: 18, r: 15.9, fill: "none", stroke: "var(--line)", "stroke-width": 4 }, s);
    let off = 0;
    [[live, "var(--ok)"], [wait, "#f59e0b"]].forEach(([n, c]) => { if (!n) return; const len = (n / list.length) * C; svg("circle", { cx: 18, cy: 18, r: 15.9, fill: "none", stroke: c, "stroke-width": 4, "stroke-dasharray": len + " " + (C - len), "stroke-dashoffset": -off }, s); off += len; });
    const c = el("div", "c"); c.append(el("b", "", avg), el("span", "", "avg rating")); box.append(c);
    const rows = el("div", "adm-dlist");
    [["var(--ok)", "Live", live], ["#f59e0b", "Waiting", wait], ["var(--muted)", "Total", list.length]].forEach(([col, l, n]) => { const r = el("div"); const lab = el("span"); const i = el("i"); i.style.background = col; lab.append(i, l); r.append(lab, el("b", "", String(n))); rows.append(r); });
    wrap.append(box, rows);
  };

  const drawReviews = () => {
    const tabs = $("adm-tabs"); tabs.replaceChildren();
    const counts = { all: reviews.length, wait: reviews.filter((r) => !r.approved).length, live: reviews.filter((r) => r.approved).length };
    [["all", "All"], ["wait", "Waiting"], ["live", "Live"]].forEach(([k, l]) => { const b = el("button", "", l + " " + counts[k]); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(filter === k)); b.addEventListener("click", () => { filter = k; drawReviews(); }); tabs.append(b); });
    const list = $("adm-reviews"); list.replaceChildren();
    const shown = reviews.filter((r) => filter === "all" || (filter === "wait" ? !r.approved : r.approved));
    if (!shown.length) { list.append(el("p", "adm-empty", reviews.length ? "Nothing in this tab." : "No reviews yet.")); return; }
    shown.forEach((r) => {
      const row = el("div", "adm-rev");
      row.append(el("span", "adm-avatar", (r.name || "?").trim().slice(0, 2).toUpperCase()));
      const head = el("div", "adm-rev-head");
      const left = el("div"); left.append(el("strong", "", r.name + " "), el("span", "adm-stars", "★".repeat(r.rating) + "☆".repeat(5 - r.rating)));
      const right = el("div"); right.append(el("span", "adm-status " + (r.approved ? "live" : "pend"), r.approved ? "Live" : "Waiting"), el("span", "adm-meta", " " + when(r.created_at)));
      head.append(left, right);
      const btns = el("div", "adm-btns");
      const mk = (label, action, cls) => { const b = el("button", cls, label); b.type = "button"; b.addEventListener("click", () => act(r, action, b)); return b; };
      const rank = el("select", "adm-rank"); rank.setAttribute("aria-label", "Featured review position"); rank.append(new Option("Not featured", ""));
      for (let i = 1; i <= 5; i++) rank.append(new Option("Top " + i, String(i)));
      rank.value = r.featured_rank ? String(r.featured_rank) : "";
      rank.addEventListener("change", async () => { const value = rank.value ? Number(rank.value) : null; rank.disabled = true; try { const out = await rpc({ action: "review", id: r.id, reviewAction: "rank", rank: value }); if (out.error) throw new Error(out.error); await load(); say("Featured review position saved.", true); } catch (e) { say(e.message); rank.disabled = false; rank.value = r.featured_rank ? String(r.featured_rank) : ""; } });
      btns.append(rank, r.approved ? mk("Hide", "hide") : mk("Approve", "approve"), mk("Delete", "delete", "del"));
      row.append(head, el("p", "adm-text", r.message), btns);
      list.append(row);
    });
  };

  const render = (d) => {
    const days = d.daily || [];
    const byDay = new Map(days.map((x) => [x.day, x]));
    last30 = [];
    for (let i = 29; i >= 0; i--) { const key = new Date(Date.now() + 8 * 3600e3 - i * 86400e3).toISOString().slice(0, 10); const x = byDay.get(key); last30.push({ key, views: x ? x.views : 0, new: x ? x.new_visitors : 0 }); }
    const today = last30[29], yday = last30[28];
    reviews = d.reviews || [];
    const pending = reviews.filter((r) => !r.approved).length;
    const tiles = $("adm-tiles"); tiles.replaceChildren();
    [["users", "var(--accent)", d.stats?.unique_visitors, "Unique visitors", null], ["eye", "#a78bfa", d.stats?.total_views, "Total views", null], ["spark", "var(--ok)", today.new, "New today", yday.new], ["chat", "#f59e0b", pending, "Reviews waiting", null]].forEach(([ic, col, n, l, prev]) => {
      const t = el("div", "adm-tile"); t.style.setProperty("--tile", col);
      t.append(el("b", "", fmt(n)), icon(ic), el("span", "l", l));
      if (prev !== null) t.append(delta(n, prev));
      tiles.append(t);
    });
    lineChart(last30); donut(reviews);
    $("adm-pending").textContent = pending ? pending + " waiting" : "";
    drawReviews();
  };

  const act = async (r, action, btn) => {
    if (action === "delete" && !(await confirmAction("Delete this review?", "This permanently deletes " + r.name + "'s review. This cannot be undone."))) return;
    if (action === "hide" && !(await confirmAction("Hide this review?", "This removes the review from public pages. You can approve it again later.", "Yes, hide review"))) return;
    say("Saving…", true);
    try {
      const res = await rpc({ action: "review", id: r.id, reviewAction: action });
      if (res.error) { say(res.error); return; }
      await load(); say(action === "approve" ? "Approved. It is live on the site." : action === "hide" ? "Hidden from the site." : "Deleted.", true);
    } catch (e) { say(e.message); }
  };

  const greet = () => {
    const h = new Date(Date.now() + 8 * 3600e3).getUTCHours();
    $("adm-hello").textContent = (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening") + ", Larck";
    $("adm-date").textContent = new Date().toLocaleDateString("en-PH", { timeZone: "Asia/Manila", weekday: "long", month: "long", day: "numeric" });
  };

  let sessionReady = false;
  const showDashboardSkeleton = () => {
    const tiles = $("adm-tiles"); tiles.replaceChildren();
    for (let i = 0; i < 4; i++) {
      const tile = el("div", "adm-skeleton-tile");
      tiles.append(tile);
    }
    const chart = $("adm-chart");
    if (chart) { chart.replaceChildren(el("i", "adm-skeleton-chart")); }
    const donut = $("adm-donut");
    if (donut) { donut.replaceChildren(el("i", "adm-skeleton-donut")); }
    const reviews = $("adm-reviews");
    if (reviews) {
      reviews.replaceChildren();
      for (let i = 0; i < 3; i++) {
        const row = el("div", "adm-skeleton-review");
        row.append(el("i", "avatar"), el("i", "line"), el("i", "line short"), el("i", "line body"));
        reviews.append(row);
      }
    }
  };

  const load = async () => {
    const firstUnlock = !sessionReady;
    const authScreen = $("adm-auth"), app = $("adm-app");
    if (firstUnlock) {
      app.hidden = false;
      app.classList.add("is-loading");
      app.setAttribute("aria-busy", "true");
      showDashboardSkeleton();
      authScreen.classList.add("unlock-pending");
    }
    try {
      const d = await rpc({ action: "overview" });
      greet();
      render(d);
      if (window.AdminShop) await window.AdminShop.init(rpc, confirmAction, say, when);
      if (window.AdminPOS) await window.AdminPOS.init(rpc, confirmAction, say, when);
      if (firstUnlock) {
        sessionReady = true;
        authScreen.classList.add("unlock-success");
        app.classList.remove("is-loading");
        app.classList.add("is-entering");
        app.removeAttribute("aria-busy");
        window.setTimeout(() => {
          authScreen.hidden = true;
          authScreen.classList.remove("unlock-pending", "unlock-success");
        }, 420);
        window.setTimeout(() => app.classList.remove("is-entering"), 700);
      } else {
        authScreen.hidden = true;
        app.hidden = false;
      }
    } catch (error) {
      if (firstUnlock) {
        app.hidden = true;
        app.classList.remove("is-loading", "is-entering");
        app.removeAttribute("aria-busy");
        authScreen.classList.remove("unlock-pending", "unlock-success");
      }
      throw error;
    }
  };

  const attemptLogin = async () => {
    if (loginPending) return;
    const input = $("adm-pass"), m = $("adm-login-msg"), password = input.value;
    if (!password) return;
    loginPending = true; m.textContent = ""; input.value = ""; setLoginLoading(true);
    try {
      const auth = await rpc({ action: "login", password });
      session = auth.token;
      await load();
    } catch (err) {
      m.textContent = err.message;
      session = "";
      input.focus();
    } finally {
      loginPending = false;
      setLoginLoading(false);
    }
  };
  $("adm-login").addEventListener("submit", (e) => { e.preventDefault(); attemptLogin(); });
  $("adm-pass").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); attemptLogin(); } });
  $("adm-pass").addEventListener("blur", (e) => {
    if (e.relatedTarget?.closest?.('button[type="submit"], #adm-eye')) return;
    if (e.currentTarget.value && !loginPending) attemptLogin();
  });
  $("adm-refresh").addEventListener("click", () => { say("", true); load().catch((e) => say(e.message)); });
  const lock = async () => {
    try { await rpc({ action: "logout" }); } catch { /* local lock still clears access */ }
    session = "";
    location.reload();
  };
  $("adm-lock").addEventListener("click", lock); $("adm-lock2").addEventListener("click", lock);
  $("adm-eye").addEventListener("click", (e) => {
    const i = $("adm-pass"), show = i.type === "password";
    i.type = show ? "text" : "password"; e.currentTarget.textContent = show ? "Hide" : "Show";
    e.currentTarget.setAttribute("aria-pressed", String(show)); e.currentTarget.setAttribute("aria-label", show ? "Hide passphrase" : "Show passphrase");
  });
  document.querySelectorAll("[data-nav]").forEach((a) => a.addEventListener("click", () => {
    document.querySelectorAll("[data-nav]").forEach((x) => x.classList.toggle("on", x === a));
  }));
})();
