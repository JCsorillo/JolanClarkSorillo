/* community.js — visitor counter + reviews, backed by Supabase (RPC only; no SDK).
   Only the public publishable key is used here. Row-level security and the
   record_visit / submit_review functions do the real protection on the server. */
(() => {
  const URL = "https://gngthfsnqsjynribsbsv.supabase.co";
  const KEY = "sb_publishable_pZSQzOHXAmMvZu9GidcdMw_eQvD-u1p";
  const ENDPOINT = URL + "/functions/v1/admin-console";
  const H = { "Content-Type": "application/json", apikey: KEY };

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } },
  };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (crypto.getRandomValues(new Uint8Array(1))[0] & 15); return (c === "x" ? r : (r & 3) | 8).toString(16);
  }));
  const vid = () => { let v = store.get("jcs_vid"); if (!v || v.length < 30) { v = uuid(); store.set("jcs_vid", v); } return v; };
  const rpc = async (fn, body) => {
    const res = await fetch(ENDPOINT, { method: "POST", headers: H, body: JSON.stringify({ action: "public-rpc", fn, args: body || {} }), cache: "no-store" });
    if (!res.ok) { let m = "Request failed"; try { m = (await res.json()).error || m; } catch { /* ignore */ } throw new Error(m); }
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
        el.innerHTML = '<span class="vc-dot" aria-hidden="true"></span>' + fmt(stats.unique_visitors) + (stats.unique_visitors === 1 ? " visitor" : " visitors");
        el.hidden = false;
      });
    } catch { /* counter is optional; stay hidden */ }
  };

  /* ---- Shared review form and approved-review wall on applicable pages ---- */
  const reviews = () => {
    const roots = document.querySelectorAll("[data-reviews]");
    if (!roots.length) return;
    const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
    const card = (r, pending) =>
      '<article class="review-card' + (pending ? " is-pending" : "") + '"><div class="review-stars" aria-label="' + r.rating + ' out of 5">' + stars(r.rating) + "</div>" +
      (pending ? '<span class="review-badge">Waiting for approval · only you can see this</span>' : "") +
      "<p>" + esc(r.message) + "</p><footer>" + esc(r.name) + " · " +
      new Date(r.created_at || Date.now()).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" }) + "</footer></article>";
    const readPending = () => { try { return JSON.parse(store.get("jcs_pending_review") || "null"); } catch { return null; } };

    const PAGE = 12;
    const fetchRows = async (mode, offset) => {
      const q = mode === "top"
        ? "order=rating.desc,created_at.desc&limit=3"
        : "order=created_at.desc&limit=" + PAGE + "&offset=" + offset;
      const res = await fetch(URL + "/rest/v1/reviews?select=name,rating,message,created_at&" + q, { headers: H });
      return res.ok ? res.json() : [];
    };

    const load = async () => {
      let s = null;
      try { s = await rpc("get_review_summary"); } catch { /* shown below */ }
      for (const root of roots) {
        const mode = root.dataset.reviewMode || "all";
        const list = root.querySelector("[data-review-list]");
        const sum = root.querySelector("[data-review-summary]");
        const more = root.querySelector("[data-review-more]");
        if (sum) sum.textContent = s === null ? "Reviews could not load right now." : s.count ? s.average + " / 5 from " + s.count + (s.count === 1 ? " review" : " reviews") : "No approved reviews yet.";
        if (!list) continue;
        let rows = [];
        try { rows = await fetchRows(mode, 0); } catch { /* empty */ }
        let pending = mode === "all" ? readPending() : null;
        if (pending && rows.some((r) => r.message === pending.message && r.name === pending.name)) { store.set("jcs_pending_review", ""); pending = null; }
        const draw = (all) => { list.innerHTML = (pending ? card(pending, true) : "") + all.map((r) => card(r, false)).join("") || '<p class="review-empty">Nothing here yet. Be the first to leave a review.</p>'; };
        let shown = rows.slice();
        draw(shown);
        if (more) {
          more.hidden = rows.length < PAGE;
          more.onclick = async () => {
            more.disabled = true;
            try { const next = await fetchRows(mode, shown.length); shown = shown.concat(next); draw(shown); more.hidden = next.length < PAGE; } catch { /* keep button */ }
            more.disabled = false;
          };
        }
      }
    };

    const form = document.querySelector("[data-reviews] form");
    if (form) {
      const status = form.querySelector("[data-review-status]");
      const shareButton = form.querySelector("[data-review-share]");
      if (shareButton) {
        const inviteUrl = new URL("/contact.html#write-review", window.location.origin).href;
        const showLink = (message) => {
          status.replaceChildren(document.createTextNode(message + " "));
          const link = document.createElement("a");
          link.href = inviteUrl;
          link.textContent = inviteUrl;
          status.append(link);
        };
        const copyInvite = async () => {
          if (navigator.clipboard && window.isSecureContext) {
            try {
              await navigator.clipboard.writeText(inviteUrl);
              return true;
            } catch { /* try the browser-compatible fallback below */ }
          }
          const field = document.createElement("textarea");
          field.value = inviteUrl;
          field.setAttribute("readonly", "");
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.append(field);
          field.select();
          field.setSelectionRange(0, field.value.length);
          let copied = false;
          try { copied = document.execCommand("copy"); } catch { /* clipboard may be blocked */ }
          field.remove();
          return copied;
        };
        shareButton.addEventListener("click", async () => {
          const original = shareButton.innerHTML;
          shareButton.disabled = true;
          status.textContent = "Preparing your review link…";
          try {
            const shareData = {
              title: "Leave a review for Jolan",
              text: "I'd love to hear your honest feedback. You can leave your own rating and review here:",
              url: inviteUrl,
            };
            if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
              try {
                await navigator.share(shareData);
                status.textContent = "Review invitation shared. Thank you!";
                return;
              } catch (err) {
                if (err && err.name === "AbortError") {
                  showLink("Sharing was cancelled. You can still copy or send this review link:");
                  return;
                }
                // A failed native share should not end the action: try copying.
              }
            }
            if (await copyInvite()) {
              status.textContent = "Review link copied! Send it to anyone you'd like to invite.";
              shareButton.innerHTML = '<span aria-hidden="true">✓</span> Link copied';
            } else {
              showLink("Your browser blocked automatic copying. Tap and hold this link to copy it:");
            }
          } catch {
            showLink("Share this review link:");
          } finally {
            shareButton.disabled = false;
            if (shareButton.isConnected && shareButton.innerHTML !== '<span aria-hidden="true">✓</span> Link copied') {
              shareButton.innerHTML = original;
            }
          }
        });
      }
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = new FormData(form);
        if (f.get("website")) return; // honeypot
        const last = Number(store.get("jcs_review_ts") || 0);
        if (Date.now() - last < 30000) { status.textContent = "Please wait a few seconds before sending again."; return; }
        const btn = form.querySelector("button[type=submit]");
        btn.disabled = true; status.textContent = "Sending…";
        try {
          const rec = { name: String(f.get("name")).trim(), rating: Number(f.get("rating")), message: String(f.get("message")).trim() };
          await rpc("submit_review", { p_name: rec.name, p_rating: rec.rating, p_message: rec.message, p_visitor: vid() });
          store.set("jcs_review_ts", String(Date.now()));
          store.set("jcs_pending_review", JSON.stringify({ ...rec, created_at: new Date().toISOString() }));
          form.reset();
          status.textContent = "Thank you! Your review was received. It shows publicly once I approve it, and you can see it below until then.";
          load();
        } catch (err) { status.textContent = "Could not send: " + err.message; }
        btn.disabled = false;
      });
    }
    load();
  };

  const go = () => { counter(); reviews(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
