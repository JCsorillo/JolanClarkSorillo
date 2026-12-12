/* community.js — visitor counter + reviews, backed by Supabase (RPC only; no SDK).
   Only the public publishable key is used here. Row-level security and the
   record_visit / submit_review functions do the real protection on the server. */
(() => {
  const SB = "https://gngthfsnqsjynribsbsv.supabase.co";
  const KEY = "sb_publishable_pZSQzOHXAmMvZu9GidcdMw_eQvD-u1p";
  const ENDPOINT = SB + "/functions/v1/admin-console";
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
      const res = await fetch(SB + "/rest/v1/reviews?select=name,rating,message,created_at&" + q, { headers: H });
      return res.ok ? res.json() : [];
    };

    const skeleton = (n) => Array.from({ length: n }, () =>
      '<div class="sk-card" aria-hidden="true"><span class="sk-line w30"></span><span class="sk-line w90"></span><span class="sk-line w70"></span><span class="sk-line w50"></span></div>').join("");
    roots.forEach((root) => { const l = root.querySelector("[data-review-list]"); if (l && !l.children.length) l.innerHTML = skeleton(root.dataset.reviewMode === "top" ? 3 : 4); });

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

    const forms = [...document.querySelectorAll("[data-reviews] form")];
    forms.forEach((form) => {
      const status = form.querySelector("[data-review-status]");
      const shareButton = form.querySelector("[data-review-share]");
      if (!shareButton) return;
      const inviteUrl = new URL("/contact/#write-review", window.location.origin).href;
      const shareText = "I'd love to hear your honest feedback. You can leave your own rating and review here:";
      const shareData = { title: "Leave a review for Jolan", text: shareText, url: inviteUrl };
      const showLink = (message) => {
        status.replaceChildren(document.createTextNode(message + " "));
        const link = document.createElement("a");
        link.href = inviteUrl; link.textContent = inviteUrl; status.append(link);
      };
      const copyInvite = async () => {
        if (navigator.clipboard && window.isSecureContext) {
          try { await navigator.clipboard.writeText(inviteUrl); return true; } catch { /* use fallback */ }
        }
        const field = document.createElement("textarea");
        field.value = inviteUrl; field.setAttribute("readonly", "");
        field.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        document.body.append(field); field.select(); field.setSelectionRange(0, field.value.length);
        let copied = false;
        try { copied = document.execCommand("copy"); } catch { /* blocked */ }
        field.remove(); return copied;
      };
      const menu = document.createElement("div");
      menu.className = "review-share-menu"; menu.hidden = true;
      menu.setAttribute("role", "group"); menu.setAttribute("aria-label", "Review sharing options");
      [["facebook","Facebook"],["messenger","Messenger"],["whatsapp","WhatsApp"],["instagram","Instagram"],["copy","Copy link"]].forEach(([action,label]) => {
        const button = document.createElement("button");
        button.type = "button"; button.dataset.shareAction = action; button.textContent = label; menu.append(button);
      });
      shareButton.insertAdjacentElement("afterend", menu);
      shareButton.setAttribute("aria-haspopup", "true");
      shareButton.setAttribute("aria-expanded", "false");
      shareButton.setAttribute("aria-label", "Share the review invitation using your device");
      const closeMenu = () => { menu.hidden = true; shareButton.setAttribute("aria-expanded", "false"); };
      const openMenu = () => {
        menu.hidden = false; shareButton.setAttribute("aria-expanded", "true");
        menu.querySelector("button")?.focus();
      };
      /* Call Web Share synchronously inside the real click event so Android opens
         its native Sharesheet while transient user activation is still available. */
      shareButton.addEventListener("click", () => {
        /* Do not gate on canShare(): some Android browsers report false for a
           valid URL/text payload even though navigator.share() works. Invoke
           Web Share directly in the click gesture to preserve user activation. */
        if (typeof navigator.share !== "function") {
          openMenu();
          status.textContent = "Your browser does not support the device share sheet. Choose a sharing option below.";
          return;
        }
        try {
          const sharing = navigator.share(shareData);
          Promise.resolve(sharing).then(() => {
            status.textContent = "Review invitation shared. Thank you!";
            closeMenu();
          }).catch((err) => {
            if (err?.name === "AbortError") {
              status.textContent = "Sharing cancelled. Your review link is still available.";
              return;
            }
            status.textContent = "The device share sheet could not open. Choose a sharing option below.";
            openMenu();
          });
        } catch {
          status.textContent = "The device share sheet could not open. Choose a sharing option below.";
          openMenu();
        }
      });
      menu.addEventListener("keydown", (event) => {
        if (event.key === "Escape") { closeMenu(); shareButton.focus(); }
      });
      document.addEventListener("click", (event) => {
        if (!menu.contains(event.target) && !shareButton.contains(event.target)) closeMenu();
      });
      menu.addEventListener("click", async (event) => {
        const actionButton = event.target.closest("[data-share-action]");
        if (!actionButton || actionButton.disabled) return;
        const action = actionButton.dataset.shareAction;
        actionButton.disabled = true;
        try {
          if (action === "facebook") {
            const url = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(inviteUrl);
            const popup = window.open(url, "_blank", "width=640,height=720");
            if (popup) { popup.opener = null; status.textContent = "Facebook share opened in a new window."; }
            else showLink("Your browser blocked the Facebook window. Copy this review link instead:");
          } else if (action === "whatsapp") {
            window.open("https://wa.me/?text=" + encodeURIComponent(shareText + " " + inviteUrl), "_blank", "noopener,noreferrer");
            status.textContent = "WhatsApp opened with your review invitation ready to send.";
          } else if (action === "messenger" || action === "instagram") {
            window.open(action === "messenger" ? "https://www.messenger.com/" : "https://www.instagram.com/direct/inbox/", "_blank", "noopener,noreferrer");
            const copied = await copyInvite();
            if (copied) status.textContent = action === "messenger" ? "Link copied. Paste it into your Messenger conversation." : "Link copied. Paste it into an Instagram DM or story.";
            else showLink("The app opened, but automatic copying was blocked. Copy this link manually:");
          } else if (action === "copy") {
            if (await copyInvite()) status.textContent = "Review link copied! Send it to anyone you'd like to invite.";
            else showLink("Automatic copying was blocked. Select and copy this review link:");
          }
          closeMenu();
        } finally { actionButton.disabled = false; }
      });
    });
    const form = forms[0];
    if (form) {
      const status = form.querySelector("[data-review-status]");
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
