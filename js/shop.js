/* Public storefront v1.1.0 — category filters, responsive cards and 30-day product questions. */
(() => {
  let shareMod = null;
  import("/js/share.js?v=5.8.0").then(m => { shareMod = m; }).catch(() => {});
  const SITE = "https://jolanclarksorillo.site";
  const doShare = (title, text, url) => {
    if (shareMod) return shareMod.shareLink({ title, text, url });
    if (navigator.share) navigator.share({ title, text, url }).catch(() => {});
    else navigator.clipboard?.writeText(url);
  };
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
  let allProducts = [];
  let activeCategory = "all";
  let searchTerm = "";
  const root = document.querySelector("[data-shop-grid]");
  const categoryRoot = document.querySelector("[data-shop-categories]");

  function renderCategories(products) {
    if (!categoryRoot) return;
    const categories = [...new Set(products.map(p => String(p.category || "").trim()).filter(Boolean))].sort((a,b) => a.localeCompare(b));
    categoryRoot.replaceChildren();
    const values = [["all", "All products"], ...categories.map(c => [c.toLowerCase(), c])];
    values.forEach(([value, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "shop-category" + (activeCategory === value ? " is-active" : "");
      button.dataset.category = value;
      button.setAttribute("aria-pressed", String(activeCategory === value));
      button.textContent = label;
      button.addEventListener("click", () => {
        activeCategory = value;
        renderCategories(allProducts);
        renderProducts();
      });
      categoryRoot.append(button);
    });
    categoryRoot.hidden = categories.length < 2;
  }

  function renderProducts() {
    if (!root) return;
    const byCategory = activeCategory === "all" ? allProducts : allProducts.filter(p => String(p.category || "").trim().toLowerCase() === activeCategory);
    const q = searchTerm.trim().toLowerCase();
    const products = q ? byCategory.filter(p => [p.title, p.description, p.category].some(v => String(v || "").toLowerCase().includes(q))) : byCategory;
    if (!products.length) {
      root.innerHTML = '<div class="shop-empty glass-card"><h2>' + (q ? 'No products match your search.' : 'No products in this category yet.') + '</h2><p>' + (q ? 'Try a different word or clear the search box.' : 'Choose another category to browse the collection.') + '</p></div>';
      return;
    }
    root.innerHTML = products.map(p => {
      const link = esc(p.link_url || "#");
      const target = p.link_url ? 'target="_blank" rel="' + (p.is_affiliate ? "sponsored " : "") + 'noopener noreferrer"' : "";
      const photo = '<button class="shop-product-image shop-product-open" type="button" data-open-product="' + esc(p.id) + '" aria-label="View details for ' + esc(p.title) + '">' + (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="" loading="lazy">' : '<span class="shop-product-image-empty" aria-hidden="true">No photo</span>') + '</button>';
      const salePrice = p.price_php != null && p.price_php !== "" ? Number(p.price_php) : null;
      const originalRaw = p.price_note == null ? "" : String(p.price_note).trim();
      const originalPrice = originalRaw !== "" && Number.isFinite(Number(originalRaw)) ? Number(originalRaw) : null;
      const hasDiscount = salePrice != null && Number.isFinite(salePrice) && originalPrice != null && originalPrice > salePrice;
      const price = salePrice != null && Number.isFinite(salePrice)
        ? '<div class="shop-price-block"><span class="shop-sale-label">' + (hasDiscount ? Math.round((1 - salePrice / originalPrice) * 100) + "% OFF" : "SALE") + '</span><strong class="shop-sale-price">' + money(salePrice) + '</strong>' + (originalPrice != null ? '<small class="shop-original-price">Original price: <s>' + money(originalPrice) + '</s></small>' : originalRaw ? '<small class="shop-original-price">Original price: ' + esc(originalRaw) + '</small>' : "") + (hasDiscount ? '<span class="shop-savings">Save ' + money(originalPrice - salePrice) + '</span>' : "") + '</div>'
        : originalRaw ? '<div class="shop-price-block"><small class="shop-original-price">' + esc(originalRaw) + '</small></div>' : "";
      const affiliate = p.is_affiliate ? '<span class="shop-affiliate-note">Affiliate link. I may earn a commission at no extra cost to you.</span>' : "";
      const title = '<button class="shop-product-title-link shop-product-open" type="button" data-open-product="' + esc(p.id) + '">' + esc(p.title) + '</button>';
      return '<article class="shop-product glass-card" id="item-' + esc(p.slug || p.id) + '" data-product="' + esc(p.id) + '">' +
        photo + '<div class="shop-product-body"><p class="eyebrow">' + esc(p.category || "Recommendation") + '</p>' +
        '<h2>' + title + '</h2><p class="shop-product-description">' + esc(p.description) + '</p>' +
        '<div class="shop-product-meta">' + (price ? '<strong>' + price + '</strong>' : "") + (p.link_url ? '<button class="button shop-product-open" type="button" data-open-product="' + esc(p.id) + '">View details</button>' : "") + '<button class="button button-secondary shop-share" type="button" data-share="' + esc(p.slug || p.id) + '" aria-label="Share ' + esc(p.title) + '">Share</button></div>' + affiliate +
        '<details class="shop-questions"><summary>Questions &amp; comments <span class="shop-question-hint">Ask about this product</span></summary><div class="shop-questions-content" aria-label="Questions about ' + esc(p.title) + '"><div class="shop-comment-list" data-comment-list="' + esc(p.id) + '"><p class="shop-loading">Loading questions…</p></div>' +
        '<form class="shop-comment-form" data-comment-form="' + esc(p.id) + '"><label>Your name<input name="name" maxlength="60" required autocomplete="name"></label><label>Ask about this product<textarea name="message" minlength="5" maxlength="500" rows="3" required placeholder="Is this product good? What should I know before buying?"></textarea></label><div class="shop-honeypot" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><button class="button button-secondary" type="submit">Post question</button><p class="shop-comment-status" role="status" aria-live="polite"></p><small>Questions are visible for 30 days, then automatically removed.</small></form></div></details></div></article>';
    }).join("");
    products.forEach(p => {
      loadComments(p.id);
      const form = root.querySelector('[data-comment-form="' + CSS.escape(p.id) + '"]');
      if (!form) return;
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
  }


  let productDialog = null;
  function ensureProductDialog() {
    if (productDialog) return productDialog;
    productDialog = document.createElement("dialog");
    productDialog.className = "shop-product-dialog";
    productDialog.setAttribute("aria-labelledby", "shop-dialog-title");
    productDialog.innerHTML = '<form method="dialog" class="shop-dialog-shell"><button class="shop-dialog-close" value="close" aria-label="Close product details">×</button><div class="shop-dialog-content"></div></form>';
    document.body.append(productDialog);
    productDialog.addEventListener("click", e => { if (e.target === productDialog) productDialog.close(); });
    return productDialog;
  }
  function trackProduct(productId, eventType) {
    return request({ action: "shop-track", product_id: productId, event_type: eventType }).catch(() => null);
  }
  function openProduct(product) {
    const dialog = ensureProductDialog();
    const content = dialog.querySelector(".shop-dialog-content");
    const price = product.price_php != null && product.price_php !== "" ? money(product.price_php) : "See current price at the retailer";
    const original = product.price_note ? '<small class="shop-dialog-original">Reference price: ' + esc(product.price_note) + '</small>' : "";
    const affiliate = product.is_affiliate ? '<p class="shop-affiliate-note">Affiliate link: I may earn a commission at no extra cost to you.</p>' : "";
    content.innerHTML = (product.image_url ? '<img class="shop-dialog-image" src="' + esc(product.image_url) + '" alt="' + esc(product.title) + '">' : "") +
      '<p class="eyebrow">' + esc(product.category || "Recommendation") + '</p><h2 id="shop-dialog-title">' + esc(product.title) + '</h2>' +
      '<p class="shop-dialog-description">' + esc(product.description || "A product recommendation selected by Jolan.") + '</p>' +
      '<div class="shop-dialog-price"><strong>' + esc(price) + '</strong>' + original + '</div>' + affiliate +
      (product.link_url ? '<a class="button shop-dialog-visit" href="' + esc(product.link_url) + '" target="_blank" rel="' + (product.is_affiliate ? "sponsored " : "") + 'noopener noreferrer" data-outbound-product="' + esc(product.id) + '">' + esc(product.link_label || "Visit retailer") + '</a>' : '<p class="shop-no-comments">A retailer link has not been added yet.</p>');
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    trackProduct(product.id, "detail_view");
  }
  document.addEventListener("click", e => {
    const open = e.target.closest("[data-open-product]");
    if (open) {
      const product = allProducts.find(p => p.id === open.dataset.openProduct);
      if (product) openProduct(product);
      return;
    }
    const outbound = e.target.closest("[data-outbound-product]");
    if (outbound) trackProduct(outbound.dataset.outboundProduct, "outbound_click");
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-share]");
    if (b) {
      const p = allProducts.find(x => (x.slug || x.id) === b.dataset.share);
      if (p) doShare(p.title, p.title + " — a pick from Jolan’s Shop:", SITE + "/shop/p/" + encodeURIComponent(p.slug || p.id) + "/");
      return;
    }
    if (e.target.closest("[data-shop-share-page]")) doShare("Jolan’s Shop", "Gear, tools and software picks from Jolan:", SITE + "/shop/");
  });
  const focusItem = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const t = id.startsWith("item-") && document.getElementById(id);
    if (!t) return;
    t.scrollIntoView({ block: "start" });
    t.classList.remove("is-flash"); void t.offsetWidth; t.classList.add("is-flash");
  };
  window.addEventListener("hashchange", focusItem);

  async function loadComments(id) {
    const list = document.querySelector('[data-comment-list="' + CSS.escape(id) + '"]');
    if (!list) return;
    try {
      const result = await request({ action:"shop-comment-public-list", product_id:id });
      const rows = result.comments || [];
      list.innerHTML = rows.length ? rows.map(c => '<article class="shop-comment"><strong>' + esc(c.name) + '</strong><p>' + esc(c.message) + '</p><time datetime="' + esc(c.created_at) + '">' + date(c.created_at) + '</time></article>').join("") : '<p class="shop-no-comments">No questions yet. Be the first to ask.</p>';
    } catch { list.innerHTML = '<p class="shop-no-comments">Questions are temporarily unavailable.</p>'; }
  }

  async function render() {
    if (!root) return;
    root.innerHTML = '<p class="shop-loading">Loading recommendations…</p>';
    try {
      const result = await request({ action: "shop-public-list" });
      allProducts = result.items || [];
      if (!allProducts.length) {
        root.innerHTML = '<div class="shop-empty glass-card"><h2>New recommendations are on the way.</h2><p>Check back soon for products and useful gear.</p></div>';
        if (categoryRoot) categoryRoot.hidden = true;
        return;
      }
      renderCategories(allProducts);
      renderProducts();
      focusItem(); setTimeout(focusItem, 800);
    } catch (err) {
      root.innerHTML = '<p class="shop-error">' + esc(err.message) + '</p>';
    }
  }
  const searchInput = document.querySelector("[data-shop-search]");
  const searchForm = document.querySelector("[data-shop-search-form]");
  if (searchInput) searchInput.addEventListener("input", () => { searchTerm = searchInput.value; renderProducts(); });
  if (searchForm) searchForm.addEventListener("submit", (e) => { e.preventDefault(); if (searchInput) searchTerm = searchInput.value; renderProducts(); document.getElementById("shop-catalog")?.scrollIntoView({ behavior: "smooth" }); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();