/* community.js — visitor counter + reviews, backed by Supabase (RPC only; no SDK).
   Only the public publishable key is used here. Row-level security and the
   record_visit / submit_review functions do the real protection on the server. */
(() => {
  const URL = "https://gngthfsnqsjynribsbsv.supabase.co";
  const KEY = "sb_publishable_pZSQzOHXAmMvZu9GidcdMw_eQvD-u1p";
  const H = { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY };

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15); return (c === "x" ? r : (r & 3) | 8).toString(16);
  }));
  const vid = () => { let v = store.get("jcs_vid"); if (!v || v.length < 30) { v = uuid(); store.set("jcs_vid", v); } return v; };
  const rpc = async (fn, body) => {
    const res = await fetch(URL + "/rest/v1/rpc/" + fn, { method: "POST", headers: H, body: JSON.stringify(body || {}) });
    if (!res.ok) { let m = "Request failed"; try { m = (await res.json()).message || m; } catch { /* ignore */ } throw new Error(m); }
    return res.json();
  };
  const fmt = (n) => new Intl.NumberFormat("en-PH").format(n);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---- Visitor counter (footer on every page) ---- */
  const counter = async () => {
    const slots = () => document.querySelectorAll("[data-visit-count]");
    if (!slots().length) return;
    try {
      const day = new Date().toISOString().slice(0, 10);
      const stats = store.get("jcs_visit_day") === day ? await rpc("get_stats") : await rpc("record_visit", { p_visitor: vid() });
      store.set("jcs_visit_day", day);
      slots().forEach((el) => {
        el.innerHTML = '<span class="vc-dot" aria-hidden="true"></span>' + fmt(stats.unique_visitors) + (stats.unique_visitors === 1 ? " visitor" : " visitors") + " · " + fmt(stats.total_views) + (stats.total_views === 1 ? " view" : " views");
        el.hidden = false;
      });
    } catch { /* counter is optional; stay hidden */ }
  };

  /* ---- Reviews (about page) ---- */
  const reviews = () => {
    const root = document.querySelector("[data-reviews]");
    if (!root) return;
    const list = root.querySelector("[data-review-list]");
    const sum = root.querySelector("[data-review-summary]");
    const form = root.querySelector("form");
    const status = root.querySelector("[data-review-status]");

    const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
    const load = async () => {
      try {
        const res = await fetch(URL + "/rest/v1/reviews?select=name,rating,message,created_at&order=created_at.desc&limit=12", { headers: H });
        const rows = res.ok ? await res.json() : [];
        const s = await rpc("get_review_summary");
        sum.textContent = s.count ? s.average + " / 5 from " + s.count + (s.count === 1 ? " review" : " reviews") : "No reviews yet. Be the first.";
        list.innerHTML = rows.map((r) =>
          '<article class="review-card mx-pre"><div class="review-stars" aria-label="' + r.rating + ' out of 5">' + stars(r.rating) + "</div><p>" + esc(r.message) +
          '</p><footer>' + esc(r.name) + " · " + new Date(r.created_at).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" }) + "</footer></article>").join("");
        list.querySelectorAll(".mx-pre").forEach((el) => el.classList.remove("mx-pre"));
      } catch { sum.textContent = "Reviews could not load right now."; }
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      if (f.get("website")) return; // honeypot
      const last = Number(store.get("jcs_review_ts") || 0);
      if (Date.now() - last < 30000) { status.textContent = "Please wait a few seconds before sending again."; return; }
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true; status.textContent = "Sending…";
      try {
        await rpc("submit_review", { p_name: f.get("name"), p_rating: Number(f.get("rating")), p_message: f.get("message"), p_visitor: vid() });
        store.set("jcs_review_ts", String(Date.now()));
        form.reset();
        status.textContent = "Thank you! Your review was received and will appear after I approve it.";
      } catch (err) { status.textContent = "Could not send: " + err.message; }
      btn.disabled = false;
    });
    load();
  };

  const go = () => { counter(); reviews(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
