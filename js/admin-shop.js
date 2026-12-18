/* Admin shop module v1.3.0 — inventory dashboard, search and status filters */
(() => {
  const $ = id => document.getElementById(id);
  let items = [], refreshShop = null;
  const CATEGORY_OPTIONS = ["Helmets", "Electronics", "Mobile & Accessories", "Computers & Tech", "Home & Living", "Fashion", "Beauty & Personal Care", "Sports & Outdoors", "Automotive", "Gaming", "Tools & Hardware"];
  const categorySelect = () => $("adm-product-category");
  const customCategory = () => $("adm-product-category-custom");
  const categoryValue = () => categorySelect().value === "__custom__" ? customCategory().value.trim() : categorySelect().value;
  const imageUrl = path => path ? "https://gngthfsnqsjynribsbsv.supabase.co/storage/v1/object/public/shop/" + path : "";
  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ask = (confirmAction, title, text, label) => confirmAction(title, text, label);
  const applyShopFilters = (items) => {
    const root = $("adm-shop-items");
    if (!root) return;
    const term = ($("adm-shop-search")?.value || "").trim().toLocaleLowerCase();
    const status = $("adm-shop-status-filter")?.value || "all";
    let shown = 0;
    root.querySelectorAll(".adm-shop-item").forEach(card => {
      const matchesText = !term || (card.dataset.search || "").includes(term);
      const matchesStatus = status === "all" || card.dataset.status === status;
      card.hidden = !(matchesText && matchesStatus);
      if (!card.hidden) shown += 1;
    });
    let empty = root.querySelector(".adm-shop-filter-empty");
    if (items.length && shown === 0) {
      if (!empty) { empty = node("p", "adm-shop-filter-empty"); root.append(empty); }
      empty.textContent = term ? "No products match your search and selected status." : "No products match this status filter.";
      empty.hidden = false;
    } else if (empty) empty.remove();

    const summary = $("adm-shop-summary");
    if (summary) {
      const affiliates = items.filter(p => !!p.is_affiliate).length;
      summary.replaceChildren();
      summary.append(
        node("strong", "", shown + " of " + items.length + " products"),
        document.createTextNode(" shown · " + affiliates + " affiliate listings · Product questions are listed inside each product.")
      );
    }
  };
  async function init(rpc, confirmAction, say, when) {
    const form = $("adm-product-form");
    if (!form) return;
    if (form.dataset.bound) return refreshShop ? refreshShop() : undefined;
    form.dataset.bound = "1";
    const reset = () => {
      form.reset(); $("adm-product-id").value = ""; $("adm-product-order").value = "0";
      $("adm-product-category-custom-wrap").hidden = true; customCategory().required = false; customCategory().value = "";
      $("adm-product-affiliate").checked = true; $("adm-product-published").checked = true;
      $("adm-product-preview").hidden = true; $("adm-product-preview").replaceChildren();
      form.hidden = true; $("adm-product-status").textContent = "";
    };
    const edit = p => {
      $("adm-product-id").value = p.id; $("adm-product-title").value = p.title || "";
      const knownCategory = CATEGORY_OPTIONS.find(c => c.toLowerCase() === String(p.category || "").toLowerCase());
      categorySelect().value = knownCategory || "__custom__";
      $("adm-product-category-custom-wrap").hidden = !!knownCategory;
      customCategory().required = !knownCategory;
      customCategory().value = knownCategory ? "" : (p.category || "");
      $("adm-product-price").value = p.price_php ?? "";
      $("adm-product-price-note").value = p.price_note || ""; $("adm-product-link").value = p.link_url || "";
      $("adm-product-description").value = p.description || ""; $("adm-product-order").value = p.sort_order || 0;
      $("adm-product-affiliate").checked = !!p.is_affiliate; $("adm-product-published").checked = !!p.published;
      $("adm-product-image").value = ""; form.hidden = false;
      const preview = $("adm-product-preview"); preview.replaceChildren();
      if (p.image_path) { const img = node("img"); img.src = imageUrl(p.image_path); img.alt = p.title + " product photo"; preview.append(img, node("span", "", "Current product photo")); preview.hidden = false; }
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    $("adm-shop-search")?.addEventListener("input", () => applyShopFilters(items));
    $("adm-shop-status-filter")?.addEventListener("change", () => applyShopFilters(items));
    async function load() {
      const data = await rpc({ action: "shop-list" }); items = data.items || [];
      const liveCount = items.filter(p => !!p.published).length;
      const draftCount = items.length - liveCount;
      const categoryCount = new Set(items.map(p => String(p.category || "").trim().toLowerCase()).filter(Boolean)).size;
      const affiliateCount = items.filter(p => !!p.is_affiliate).length;
      const overview = $("adm-shop-overview");
      if (overview) {
        const values = [items.length, liveCount, draftCount, categoryCount];
        const labels = ["Total products", "Published", "Drafts", "Categories"];
        overview.replaceChildren();
        values.forEach((value, i) => {
          const tile = node("div", "adm-shop-kpi");
          tile.append(node("b", "", String(value)), node("span", "", labels[i]));
          overview.append(tile);
        });
      }
      const summary = $("adm-shop-summary");
      if (summary) {
        summary.replaceChildren();
        const strong = node("strong", "", String(affiliateCount) + " affiliate listings");
        summary.append(strong, document.createTextNode(" · " + (items.length ? "Inventory is up to date." : "Add a product to start building your shop.") + " Product questions appear inside each listing below."));
      }
      const root = $("adm-shop-items"); root.replaceChildren();
      if (!items.length) { root.append(node("p", "adm-empty", "No products yet. Add your first affiliate recommendation.")); return; }
      for (const p of items) {
        const card = node("article", "adm-shop-item");
        card.dataset.search = [p.title, p.category, p.description].filter(Boolean).join(" ").toLocaleLowerCase();
        card.dataset.status = p.published ? "published" : "draft";
        const image = node("img", "adm-shop-thumb"); image.alt = p.title + " product photo"; image.loading = "lazy"; image.src = imageUrl(p.image_path); if (!p.image_path) image.hidden = true;
        const details = node("div", "adm-shop-details"), heading = node("div", "adm-shop-title");
        heading.append(node("strong", "", p.title), node("span", "adm-status " + (p.published ? "live" : "pend"), p.published ? "Published" : "Draft"));
        details.append(heading, node("p", "adm-meta", [p.category, [p.price_php != null ? "Sale ₱" + Number(p.price_php).toLocaleString("en-PH") : "", p.price_note ? "Original " + (Number.isFinite(Number(p.price_note)) ? "₱" + Number(p.price_note).toLocaleString("en-PH") : String(p.price_note)) : ""].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")), node("p", "adm-shop-description", p.description || "No description added."));
        const actions = node("div", "adm-btns");
        const editButton = node("button", "", "Edit"); editButton.type = "button"; editButton.onclick = () => edit(p);
        const toggle = node("button", "", p.published ? "Unpublish" : "Publish"); toggle.type = "button"; toggle.onclick = async () => { try { await rpc({ action: "shop-save", item: { ...p, published: !p.published } }); await load(); say(p.published ? "Product unpublished." : "Product published.", true); } catch (e) { say(e.message); } };
        const remove = node("button", "del", "Delete"); remove.type = "button"; remove.onclick = async () => { if (!await ask(confirmAction, "Delete this product?", "This permanently removes " + p.title + ", its photo, and its product questions.", "Yes, delete product")) return; try { await rpc({ action: "shop-delete", id: p.id }); await load(); say("Product deleted.", true); } catch (e) { say(e.message); } };
        actions.append(editButton, toggle, remove); details.append(actions);
        const comments = node("div", "adm-shop-comments"); comments.append(node("h3", "", "Recent product questions"));
        const list = node("div", "adm-comment-list", "Loading…"); comments.append(list); card.append(image, details, comments); root.append(card);
        rpc({ action: "shop-comment-list", product_id: p.id }).then(data => {
          list.replaceChildren(); const rows = data.comments || [];
          if (!rows.length) list.append(node("p", "adm-meta", "No recent questions."));
          rows.forEach(c => {
            const row = node("div", "adm-comment"); row.append(node("strong", "", c.name), node("p", "", c.message), node("small", "adm-meta", when(c.created_at)));
            const del = node("button", "del", "Delete"); del.type = "button"; del.onclick = async () => { if (!await ask(confirmAction, "Delete this comment?", "Remove this visitor question permanently?")) return; try { await rpc({ action: "shop-comment-delete", id: c.id }); row.remove(); } catch (e) { say(e.message); } };
            row.append(del); list.append(row);
          });
        }).catch(e => { list.textContent = e.message; });
      }
      applyShopFilters(items);
    }
    refreshShop = load;
    categorySelect().addEventListener("change", () => {
      const custom = categorySelect().value === "__custom__";
      $("adm-product-category-custom-wrap").hidden = !custom;
      customCategory().required = custom;
      if (custom) customCategory().focus(); else customCategory().value = "";
    });
    $("adm-shop-new").onclick = () => { reset(); form.hidden = false; $("adm-product-title").focus(); };
    $("adm-product-cancel").onclick = reset;
    $("adm-product-image").onchange = () => {
      const file = $("adm-product-image").files[0], preview = $("adm-product-preview"); preview.replaceChildren();
      if (!file) { preview.hidden = true; return; }
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 716800) { $("adm-product-status").textContent = "Choose a JPG, PNG or WebP image no larger than 700 KB."; $("adm-product-image").value = ""; preview.hidden = true; return; }
      const img = node("img"); img.src = URL.createObjectURL(file); img.alt = "Selected product photo preview"; preview.append(img); preview.hidden = false;
    };
    form.onsubmit = async e => {
      e.preventDefault(); const status = $("adm-product-status"), save = $("adm-product-save"); save.disabled = true; status.textContent = "Saving product…";
      try {
        let imagePath = items.find(p => p.id === $("adm-product-id").value)?.image_path || "";
        const file = $("adm-product-image").files[0];
        if (file) {
          const dataUrl = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
          imagePath = (await rpc({ action: "shop-upload", data: String(dataUrl).split(",")[1] })).path;
        }
        const item = { id: $("adm-product-id").value || undefined, title: $("adm-product-title").value.trim(), category: categoryValue(), price_php: $("adm-product-price").value || null, price_note: $("adm-product-price-note").value || null, link_url: $("adm-product-link").value.trim(), description: $("adm-product-description").value.trim(), image_path: imagePath, sort_order: Number($("adm-product-order").value || 0), is_affiliate: $("adm-product-affiliate").checked, published: $("adm-product-published").checked };
        await rpc({ action: "shop-save", item }); reset(); await load(); say("Product saved.", true);
      } catch (err) { status.textContent = err.message; } finally { save.disabled = false; }
    };
    await load();
    return load;
  }
  window.AdminShop = { init };
})();