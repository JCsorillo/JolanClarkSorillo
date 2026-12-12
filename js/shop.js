/* Public storefront v1.0.0 — affiliate cards and 30-day product questions. */
(() => {
  const API = "https://gngthfsnqsjynribsbsv.supabase.co/functions/v1/admin-console";
  const KEY = "sb_publishable_pZSQzOHXAmMvZu9GidcdMw_eQvD-u1p";
  const headers = { "Content-Type": "application/json", apikey: KEY };
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const money = n => n == null ? "" : "₱" + Number(n).toLocaleString("en-PH");
  const request = async body => {
    const res = await fetch(API, { method: "POST", headers, body: JSON.stringify(body), cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "The store is temporarily unavailable.");
    return data;
  };
  const date = value => new Date(value).toLocaleDateString("en-PH", { month:"short", day:"numeric", year:"numeric" });
  async function render() {
    const root = document.querySelector("[data-shop-grid]");
    if (!root) return;
    root.innerHTML = '<p class="shop-loading">Loading recommendations…</p>';
    try {
      const result = await request({ action: "shop-public-list" });
      const products = result.items || [];
      if (!products.length) { root.innerHTML = '<div class="shop-empty glass-card"><h2>New recommendations are on the way.</h2><p>Check back soon for products and useful gear.</p></div>'; return; }
      root.innerHTML = products.map(p => {
        const link = esc(p.link_url || "#");
        const photo = p.image_url ? '<a class="shop-product-image" href="' + link + '" ' + (p.link_url ? 'target="_blank" rel="sponsored noopener noreferrer"' : "") + ' aria-label="Open ' + esc(p.title) + '"><img src="' + esc(p.image_url) + '" alt="' + esc(p.title) + '" loading="lazy"></a>' : "";
        const price = p.price_php != null ? money(p.price_php) : esc(p.price_note || "");
        const affiliate = p.is_affiliate ? '<span class="shop-affiliate-note">Affiliate link · I may earn a commission at no extra cost to you.</span>' : "";
        return '<article class="shop-product glass-card" data-product="' + esc(p.id) + '">' +
          photo + '<div class="shop-product-body"><p class="eyebrow">' + esc(p.category || "Recommendation") + '</p>' +
          '<h2>' + esc(p.title) + '</h2><p class="shop-product-description">' + esc(p.description) + '</p>' +
          '<div class="shop-product-meta">' + (price ? '<strong>' + price + '</strong>' : "") + (p.link_url ? '<a class="button" href="' + link + '" target="_blank" rel="' + (p.is_affiliate ? "sponsored " : "") + 'noopener noreferrer">' + esc(p.link_label || "View product") + ' ↗</a>' : "") + '</div>' + affiliate +
          '<section class="shop-questions" aria-label="Questions about ' + esc(p.title) + '"><h3>Questions &amp; comments</h3><div class="shop-comment-list" data-comment-list="' + esc(p.id) + '"><p class="shop-loading">Loading questions…</p></div>' +
          '<form class="shop-comment-form" data-comment-form="' + esc(p.id) + '"><label>Your name<input name="name" maxlength="60" required autocomplete="name"></label><label>Ask about this product<textarea name="message" minlength="5" maxlength="500" rows="3" required placeholder="Is this product good? What should I know before buying?"></textarea></label><div class="shop-honeypot" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><button class="button button-secondary" type="submit">Post question</button><p class="shop-comment-status" role="status" aria-live="polite"></p><small>Questions are visible for 30 days, then automatically removed.</small></form></section></div></article>';
      }).join("");
      products.forEach(p => {
        loadComments(p.id);
        const form = root.querySelector('[data-comment-form="' + CSS.escape(p.id) + '"]');
        form.addEventListener("submit", async e => {
          e.preventDefault();
          const status = form.querySelector(".shop-comment-status"), button = form.querySelector("button[type=submit]");
          const fd = new FormData(form); button.disabled = true; status.textContent = "Posting…";
          try {
            await request({ action:"shop-comment-submit", product_id:p.id, name:String(fd.get("name") || "").trim(), message:String(fd.get("message") || "").trim(), website:String(fd.get("website") || "") });
            form.reset(); status.textContent = "Your question has been posted."; await loadComments(p.id);
          } catch (err) { status.textContent = err.message; }
          finally { button.disabled = false; }
        });
      });
    } catch (err) { root.innerHTML = '<p class="shop-error">' + esc(err.message) + '</p>'; }
  }
  async function loadComments(id) {
    const list = document.querySelector('[data-comment-list="' + CSS.escape(id) + '"]');
    if (!list) return;
    try {
      const result = await request({ action:"shop-comment-public-list", product_id:id });
      const rows = result.comments || [];
      list.innerHTML = rows.length ? rows.map(c => '<article class="shop-comment"><strong>' + esc(c.name) + '</strong><p>' + esc(c.message) + '</p><time datetime="' + esc(c.created_at) + '">' + date(c.created_at) + '</time></article>').join("") : '<p class="shop-no-comments">No questions yet. Be the first to ask.</p>';
    } catch { list.innerHTML = '<p class="shop-no-comments">Questions are temporarily unavailable.</p>'; }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();