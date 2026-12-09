/* admin.js — private moderation + stats page. The passphrase is checked on the server
   (hashed, rate-limited); nothing secret lives in this file. */
(() => {
  const URL = "https://gngthfsnqsjynribsbsv.supabase.co";
  const KEY = "sb_publishable_pZSQzOHXAmMvZu9GidcdMw_eQvD-u1p";
  const H = { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY };
  const $ = (id) => document.getElementById(id);
  let pass = "";
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* ignore */ } }, del(k) { try { sessionStorage.removeItem(k); } catch { /* ignore */ } } };
  try { const t = localStorage.getItem("theme"); if (t === "dark" || t === "light") document.documentElement.dataset.theme = t; } catch { /* ignore */ }

  const rpc = async (fn, body) => {
    const res = await fetch(URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: H, body: JSON.stringify(body) });
    if (!res.ok) throw new Error("Server error " + res.status);
    return res.json();
  };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const fmt = (n) => new Intl.NumberFormat("en-PH").format(n || 0);
  const when = (iso) => new Date(iso).toLocaleString("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium", timeStyle: "short" });
  const say = (msg, ok) => { const m = $("adm-msg"); m.textContent = msg || ""; m.className = "adm-msg" + (ok ? " ok" : ""); };

  const render = (d) => {
    const tiles = $("adm-tiles"); tiles.replaceChildren();
    const days = d.daily || [];
    const today = days.length ? days[days.length - 1] : null;
    const pending = (d.reviews || []).filter((r) => !r.approved).length;
    [[d.stats?.unique_visitors, "Unique visitors"], [d.stats?.total_views, "Total views"], [today ? today.new_visitors : 0, "New today"], [pending, "Reviews waiting"]].forEach(([n, l]) => {
      const t = el("div", "adm-tile"); t.append(el("b", "", fmt(n)), el("span", "", l)); tiles.append(t);
    });

    const chart = $("adm-chart"); chart.replaceChildren();
    const byDay = new Map(days.map((x) => [x.day, x]));
    const out = [];
    for (let i = 29; i >= 0; i--) {
      const dt = new Date(Date.now() + 8 * 3600e3 - i * 86400e3); const key = dt.toISOString().slice(0, 10);
      out.push([key, byDay.get(key)?.new_visitors || 0]);
    }
    const max = Math.max(1, ...out.map((x) => x[1]));
    out.forEach(([k, v]) => { const b = el("i", "adm-bar" + (v ? "" : " is-empty")); b.style.height = Math.max(2, Math.round((v / max) * 130)) + "px"; b.title = k + ": " + v; chart.append(b); });

    $("adm-pending").textContent = pending ? pending + " waiting" : "";
    const list = $("adm-reviews"); list.replaceChildren();
    if (!(d.reviews || []).length) { list.append(el("p", "adm-empty", "No reviews yet.")); return; }
    d.reviews.forEach((r) => {
      const row = el("div", "adm-rev");
      const head = el("div", "adm-rev-head");
      const left = el("div"); left.append(el("strong", "", r.name + " "), el("span", "adm-stars", "★".repeat(r.rating) + "☆".repeat(5 - r.rating)));
      const right = el("div"); right.append(el("span", "adm-status " + (r.approved ? "live" : "pend"), r.approved ? "Live" : "Waiting"), el("span", "adm-meta", " " + when(r.created_at)));
      head.append(left, right);
      const btns = el("div", "adm-btns");
      const mk = (label, action, cls) => { const b = el("button", cls, label); b.type = "button"; b.addEventListener("click", () => act(r, action, b)); return b; };
      btns.append(r.approved ? mk("Hide", "hide") : mk("Approve", "approve"));
      const del = mk("Delete", "delete", "del");
      btns.append(del);
      row.append(head, el("p", "adm-text", r.message), btns);
      list.append(row);
    });
  };

  const act = async (r, action, btn) => {
    if (action === "delete") {
      if (btn.dataset.sure !== "1") { btn.dataset.sure = "1"; btn.textContent = "Tap again to delete"; setTimeout(() => { btn.dataset.sure = ""; btn.textContent = "Delete"; }, 3500); return; }
    }
    say("Saving…", true);
    try {
      const res = await rpc("admin_review_action", { p_pass: pass, p_id: r.id, p_action: action });
      if (res.error) { say(res.error); return; }
      await load(); say(action === "approve" ? "Approved. It is live on the site." : action === "hide" ? "Hidden from the site." : "Deleted.", true);
    } catch (e) { say(e.message); }
  };

  const load = async () => {
    const d = await rpc("admin_overview", { p_pass: pass });
    if (d.error) throw new Error(d.error);
    $("adm-login").hidden = true; $("adm-panel").hidden = false; $("adm-refresh").hidden = false; $("adm-lock").hidden = false;
    render(d);
  };

  $("adm-login").addEventListener("submit", async (e) => {
    e.preventDefault(); const m = $("adm-login-msg"); m.textContent = "";
    pass = $("adm-pass").value.trim();
    try { await load(); ss.set("jcs_adm", pass); $("adm-pass").value = ""; } catch (err) { m.textContent = err.message; pass = ""; }
  });
  $("adm-refresh").addEventListener("click", () => { say("", true); load().catch((e) => say(e.message)); });
  $("adm-lock").addEventListener("click", () => { pass = ""; ss.del("jcs_adm"); location.reload(); });
  const saved = ss.get("jcs_adm");
  if (saved) { pass = saved; load().catch(() => { pass = ""; ss.del("jcs_adm"); }); }
})();
