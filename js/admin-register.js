/* Admin POS + Inventory + Sales dashboard v1.1.0 (window.AdminRegister)
   Talks to the admin-pos edge function through the shared rpc() from admin.js. All markup is built with DOM APIs (CSP: no inline styles/scripts). */
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const php = (n) => "₱" + new Intl.NumberFormat("en-PH", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(n) || 0);
  const day = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  const METHODS = [["cash", "Cash"], ["gcash", "GCash"], ["maya", "Maya"], ["bank", "Bank"], ["other", "Other"]];
  const STATUS = { ok: "In stock", low: "Low stock", out: "Out of stock", untracked: "Not tracked" };

  let rpc, confirmAction, say, when;
  let inv = [], moves = [], sales = [], cart = [], method = "cash", lastReceipt = null, built = false, term = "", invFilter = "all", busy = false;
  const ui = {};

  const statusOf = (p) => !p.tracked ? "untracked" : p.stock <= 0 ? "out" : p.stock <= p.low_stock_at ? "low" : "ok";
  const done = () => sales.filter((s) => s.status === "completed");

  /* ---------- data ---------- */
  async function loadAll() {
    const [a, b] = await Promise.all([rpc({ action: "inv-list" }), rpc({ action: "pos-report" })]);
    inv = a.items || []; moves = a.movements || []; sales = b.sales || [];
    // drop cart lines whose product vanished or no longer has stock
    cart = cart.filter((l) => !l.item_id || inv.some((p) => p.id === l.item_id));
    renderAll();
  }
  const guard = async (fn) => { if (busy) return; busy = true; try { await fn(); } catch (e) { say(e.message); } finally { busy = false; } };

  /* ---------- POS ---------- */
  function renderGrid() {
    const g = ui.grid; g.replaceChildren();
    const t = term.toLowerCase();
    const list = inv.filter((p) => !t || (p.title + " " + (p.sku || "") + " " + (p.category || "")).toLowerCase().includes(t));
    if (!list.length) { g.append(el("p", "adm-empty", inv.length ? "No products match your search." : "Add products in Shop management first.")); return; }
    list.forEach((p) => {
      const st = statusOf(p), noPrice = p.price_php == null;
      const b = el("button", "pos-tile" + (st === "out" || noPrice ? " is-off" : ""));
      b.type = "button"; b.disabled = st === "out" || noPrice;
      const img = el("span", "pos-tile-img");
      if (p.image_url) { const i = document.createElement("img"); i.src = p.image_url; i.alt = ""; i.loading = "lazy"; img.append(i); }
      b.append(img, el("b", "pos-tile-title", p.title), el("span", "pos-tile-price", noPrice ? "No price set" : php(p.price_php)), el("span", "pos-chip is-" + st, p.tracked ? (st === "out" ? "Out" : p.stock + " left") : "Untracked"));
      b.addEventListener("click", () => addLine(p));
      g.append(b);
    });
  }
  function addLine(p) {
    const found = cart.find((l) => l.item_id === p.id);
    const max = p.tracked ? p.stock : null;
    if (found) { if (max != null && found.qty >= max) return say("Only " + max + " in stock for " + p.title + "."); found.qty += 1; }
    else cart.push({ key: p.id, item_id: p.id, title: p.title, price: Number(p.price_php), qty: 1, max });
    say(""); renderCart();
  }
  const totals = () => {
    const sub = cart.reduce((s, l) => s + l.price * l.qty, 0);
    const disc = Math.min(Math.max(Number(ui.discount.value) || 0, 0), sub);
    return { sub, disc, total: sub - disc };
  };
  function renderCart() {
    const c = ui.lines; c.replaceChildren();
    if (!cart.length) c.append(el("p", "adm-empty", "Tap a product to add it to the sale."));
    cart.forEach((l) => {
      const row = el("div", "pos-line");
      const info = el("div", "pos-line-info"); info.append(el("b", "", l.title), el("small", "", php(l.price) + " each"));
      const qty = el("div", "pos-qty");
      const minus = el("button", "ghost", "−"), plus = el("button", "ghost", "+"), n = el("output", "", String(l.qty));
      minus.type = plus.type = "button"; minus.setAttribute("aria-label", "Remove one " + l.title); plus.setAttribute("aria-label", "Add one " + l.title);
      minus.addEventListener("click", () => { l.qty -= 1; if (l.qty < 1) cart = cart.filter((x) => x !== l); renderCart(); });
      plus.addEventListener("click", () => { if (l.max != null && l.qty >= l.max) return say("Only " + l.max + " in stock for " + l.title + "."); l.qty += 1; renderCart(); });
      qty.append(minus, n, plus);
      row.append(info, qty, el("b", "pos-line-total", php(l.price * l.qty)));
      c.append(row);
    });
    const t = totals();
    ui.sub.textContent = php(t.sub); ui.total.textContent = php(t.total);
    ui.cashRow.hidden = method !== "cash";
    const cash = ui.cash.value === "" ? null : Number(ui.cash.value);
    ui.change.textContent = method !== "cash" ? "" : cash == null ? "Leave blank for exact cash." : cash >= t.total ? "Change: " + php(cash - t.total) : "Short by " + php(t.total - cash);
    ui.change.className = "pos-change" + (cash != null && cash < t.total ? " bad" : "");
    ui.charge.disabled = !cart.length || (method === "cash" && cash != null && cash < t.total);
    ui.charge.textContent = cart.length ? "Charge " + php(t.total) : "Charge";
  }
  function receiptText(r, s) {
    const lines = ["JOLAN CLARK A. SORILLO — SHOP", "Receipt #" + r.receipt_no + " · " + new Date().toLocaleString("en-PH", { timeZone: "Asia/Manila" }), "-".repeat(30)];
    s.items.forEach((l) => lines.push(l.qty + " × " + l.title + "  " + php(l.price * l.qty)));
    lines.push("-".repeat(30), "Subtotal  " + php(r.subtotal));
    if (r.discount) lines.push("Discount  -" + php(r.discount));
    lines.push("TOTAL  " + php(r.total), "Paid by  " + s.method.toUpperCase());
    if (r.change != null) lines.push("Change  " + php(r.change));
    lines.push("Thank you!");
    return lines.join("\n");
  }
  async function charge() {
    const snap = { items: cart.map((l) => ({ ...l })), method };
    const t = totals();
    let ok = false;
    ui.charge.classList.add("is-busy"); ui.charge.disabled = true; ui.charge.textContent = "Recording sale…";
    await guard(async () => {
      const d = await rpc({ action: "pos-checkout", method, discount: t.disc, cash: method === "cash" && ui.cash.value !== "" ? Number(ui.cash.value) : null, customer: ui.customer.value, note: ui.note.value,
        lines: cart.map((l) => ({ item_id: l.item_id, title: l.title, price: l.price, qty: l.qty })) });
      lastReceipt = receiptText(d.sale, snap);
      cart = []; ui.discount.value = ""; ui.cash.value = ""; ui.customer.value = ""; ui.note.value = "";
      ok = true; showReceipt(); say("Sale #" + d.sale.receipt_no + " recorded — " + php(d.sale.total) + ".", true);
      await loadAll();
    });
    ui.charge.classList.remove("is-busy");
    if (ok) { ui.charge.classList.add("is-done"); ui.charge.textContent = "✓ Sale recorded"; setTimeout(() => { ui.charge.classList.remove("is-done"); renderCart(); }, 1400); }
    else renderCart();
  }
  function showReceipt() {
    ui.receipt.hidden = !lastReceipt; ui.receiptText.textContent = lastReceipt || "";
  }

  /* ---------- Inventory ---------- */
  function renderInventory() {
    const tracked = inv.filter((p) => p.tracked);
    const units = tracked.reduce((s, p) => s + p.stock, 0);
    const cost = tracked.reduce((s, p) => s + (p.cost_php != null ? p.cost_php * p.stock : 0), 0);
    const retail = tracked.reduce((s, p) => s + (p.price_php != null ? p.price_php * p.stock : 0), 0);
    const low = inv.filter((p) => ["low", "out"].includes(statusOf(p))).length;
    fillKpis(ui.invKpis, [["Tracked products", tracked.length + " / " + inv.length], ["Units in stock", units], ["Stock value (cost)", php(cost)], ["Stock value (retail)", php(retail)], ["Needs restock", low, low ? "warn" : "good"]]);
    const list = ui.invList; list.replaceChildren();
    const t = (ui.invSearch.value || "").toLowerCase();
    const rows = inv.filter((p) => (invFilter === "all" || statusOf(p) === invFilter) && (!t || (p.title + " " + (p.sku || "")).toLowerCase().includes(t)));
    if (!rows.length) list.append(el("p", "adm-empty", inv.length ? "Nothing matches this filter." : "No products yet."));
    rows.forEach((p) => {
      const st = statusOf(p), row = el("div", "inv-row");
      const img = el("span", "pos-tile-img"); if (p.image_url) { const i = document.createElement("img"); i.src = p.image_url; i.alt = ""; i.loading = "lazy"; img.append(i); }
      const main = el("div", "inv-main"); main.append(el("b", "", p.title), el("small", "", [p.sku ? "SKU " + p.sku : "No SKU", p.category || "", p.price_php != null ? php(p.price_php) : "No price"].filter(Boolean).join(" · ")));
      const qty = el("div", "inv-qty"); qty.append(el("b", "", p.tracked ? String(p.stock) : "—"), el("span", "pos-chip is-" + st, STATUS[st]));
      const btn = el("button", "ghost", p.tracked ? "Manage" : "Start tracking"); btn.type = "button";
      btn.addEventListener("click", () => openStock(p));
      row.append(img, main, qty, btn); list.append(row);
    });
    const m = ui.moves; m.replaceChildren();
    if (!moves.length) m.append(el("p", "adm-empty", "Stock changes will be listed here."));
    moves.slice(0, 12).forEach((x) => {
      const r = el("div", "mv-row"); r.append(el("b", x.delta > 0 ? "pos" : "neg", (x.delta > 0 ? "+" : "") + x.delta), el("span", "", x.title || "Removed product"), el("small", "", x.reason + (x.note ? " · " + x.note : "") + " · " + when(x.created_at)));
      m.append(r);
    });
  }
  function openStock(p) {
    const d = ui.dialog, f = ui.dform;
    f.dataset.id = p.id; ui.dtitle.textContent = p.title;
    ui.dstock.textContent = p.tracked ? "Currently " + p.stock + " in stock" : "Not tracked yet — enter the opening stock below.";
    f.elements.delta.value = ""; f.elements.note.value = ""; f.elements.reason.value = p.tracked ? "restock" : "restock";
    f.elements.sku.value = p.sku || ""; f.elements.cost.value = p.cost_php ?? ""; f.elements.low.value = p.low_stock_at ?? 5;
    ui.derr.textContent = "";
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  }
  async function saveStock(e) {
    e.preventDefault();
    const f = ui.dform, id = f.dataset.id, delta = f.elements.delta.value === "" ? 0 : Number(f.elements.delta.value);
    ui.derr.textContent = "";
    if (!Number.isInteger(delta)) { ui.derr.textContent = "Stock change must be a whole number."; return; }
    if (busy) return; busy = true;
    try {
      await rpc({ action: "inv-save", item_id: id, sku: f.elements.sku.value, cost_php: f.elements.cost.value === "" ? null : Number(f.elements.cost.value), low_stock_at: f.elements.low.value === "" ? 5 : Number(f.elements.low.value) });
      if (delta !== 0) await rpc({ action: "inv-adjust", item_id: id, delta, reason: delta < 0 && f.elements.reason.value === "restock" ? "adjust" : f.elements.reason.value, note: f.elements.note.value });
      ui.dialog.close(); say("Inventory updated.", true);
      busy = false; await loadAll();
    } catch (err) { ui.derr.textContent = err.message; } finally { busy = false; }
  }

  /* ---------- Sales dashboard ---------- */
  function fillKpis(root, items) {
    root.replaceChildren();
    items.forEach(([label, value, tone]) => { const k = el("div", "adm-shop-kpi" + (tone ? " " + tone : "")); k.append(el("b", "", String(value)), el("span", "", label)); root.append(k); });
  }
  function sumSales(list) {
    let revenue = 0, discount = 0, margin = 0, units = 0;
    list.forEach((s) => { revenue += Number(s.total); discount += Number(s.discount); (s.pos_sale_items || []).forEach((l) => { units += l.qty; if (l.cost_php != null) margin += Number(l.line_total) - Number(l.cost_php) * l.qty; }); });
    return { revenue, orders: list.length, units, profit: margin - discount, avg: list.length ? revenue / list.length : 0 };
  }
  function renderSales() {
    const ok = done(), today = day(new Date().toISOString());
    const d7 = new Set(Array.from({ length: 7 }, (_, i) => day(new Date(Date.now() - i * 86400000).toISOString())));
    const T = sumSales(ok.filter((s) => day(s.created_at) === today)), W = sumSales(ok.filter((s) => d7.has(day(s.created_at)))), M = sumSales(ok);
    fillKpis(ui.salesKpis, [["Today", php(T.revenue)], ["Orders today", T.orders], ["Last 7 days", php(W.revenue)], ["Last 30 days", php(M.revenue)], ["Avg. order (30d)", php(M.avg)], ["Est. profit (30d)", php(M.profit), M.profit >= 0 ? "good" : "warn"]]);
    // 14-day bars
    const days = Array.from({ length: 14 }, (_, i) => day(new Date(Date.now() - (13 - i) * 86400000).toISOString()));
    const by = Object.fromEntries(days.map((d) => [d, 0])); ok.forEach((s) => { const d = day(s.created_at); if (d in by) by[d] += Number(s.total); });
    const max = Math.max(1, ...Object.values(by)); ui.bars.replaceChildren();
    days.forEach((d) => {
      const col = el("div", "bar-col"), bar = el("span", "bar" + (by[d] ? "" : " is-zero")); bar.style.height = Math.max(by[d] ? 6 : 2, (by[d] / max) * 100) + "%";
      col.title = d + ": " + php(by[d]); col.append(bar, el("small", "", d.slice(8)));
      ui.bars.append(col);
    });
    // top sellers + payments
    const prod = {}, pay = {};
    ok.forEach((s) => { pay[s.payment_method] = (pay[s.payment_method] || 0) + Number(s.total); (s.pos_sale_items || []).forEach((l) => { const p = prod[l.title] || (prod[l.title] = { qty: 0, rev: 0 }); p.qty += l.qty; p.rev += Number(l.line_total); }); });
    const top = Object.entries(prod).sort((a, b) => b[1].rev - a[1].rev).slice(0, 5);
    ui.top.replaceChildren(); if (!top.length) ui.top.append(el("p", "adm-empty", "Top sellers appear after your first sale."));
    top.forEach(([name, v], i) => { const r = el("div", "rank-row"); r.append(el("span", "rank-n", String(i + 1)), el("b", "", name), el("small", "", v.qty + " sold"), el("b", "", php(v.rev))); ui.top.append(r); });
    ui.pay.replaceChildren(); const pe = Object.entries(pay).sort((a, b) => b[1] - a[1]);
    if (!pe.length) ui.pay.append(el("p", "adm-empty", "No payments yet."));
    pe.forEach(([m, v]) => { const r = el("div", "rank-row"); r.append(el("b", "", (METHODS.find((x) => x[0] === m) || [0, m])[1]), el("small", "", Math.round((v / M.revenue) * 100) + "%"), el("b", "", php(v))); ui.pay.append(r); });
    // low stock watchlist
    const watch = inv.filter((p) => ["low", "out"].includes(statusOf(p))).sort((a, b) => a.stock - b.stock).slice(0, 6);
    ui.watch.replaceChildren(); if (!watch.length) ui.watch.append(el("p", "adm-empty", "Nothing is running low."));
    watch.forEach((p) => { const r = el("div", "rank-row"); r.append(el("b", "", p.title), el("span", "pos-chip is-" + statusOf(p), p.stock + " left")); ui.watch.append(r); });
    // history
    ui.hist.replaceChildren(); if (!sales.length) ui.hist.append(el("p", "adm-empty", "No sales yet. Ring up your first one in POS."));
    sales.slice(0, 25).forEach((s) => {
      const r = el("div", "sale-row" + (s.status === "voided" ? " is-void" : ""));
      const items = (s.pos_sale_items || []).map((l) => l.qty + "× " + l.title).join(", ");
      const main = el("div", "sale-main"); main.append(el("b", "", "#" + s.receipt_no + " · " + php(s.total)), el("small", "", when(s.created_at) + " · " + ((METHODS.find((x) => x[0] === s.payment_method) || [0, s.payment_method])[1]) + (s.customer ? " · " + s.customer : "")), el("small", "sale-items", items));
      r.append(main, el("span", "pos-chip is-" + (s.status === "voided" ? "out" : "ok"), s.status === "voided" ? "Voided" : "Paid"));
      if (s.status === "completed") {
        const v = el("button", "ghost", "Void"); v.type = "button";
        v.addEventListener("click", async () => { if (!(await confirmAction("Void receipt #" + s.receipt_no + "?", "The sale is marked as voided and its items go back into stock.", "Void sale"))) return; await guard(async () => { await rpc({ action: "pos-void", id: s.id }); say("Receipt #" + s.receipt_no + " voided and stock restored.", true); await loadAll(); }); });
        r.append(v);
      }
      ui.hist.append(r);
    });
  }

  function renderAll() { renderGrid(); renderCart(); renderInventory(); renderSales(); showReceipt(); }

  /* ---------- build ---------- */
  const section = (id, eyebrow, title) => {
    const s = $(id); s.replaceChildren();
    const head = el("div", "card-head"); const h = el("div"); h.append(el("p", "eyebrow", eyebrow), el("h2", "", title)); head.append(h); s.append(head);
    return { s, head };
  };
  function field(label, input, hint) { const l = el("label", "", label); l.append(input); if (hint) l.append(el("small", "", hint)); return l; }
  function input(type, attrs = {}) { const i = document.createElement("input"); i.type = type; Object.entries(attrs).forEach(([k, v]) => i.setAttribute(k, v)); return i; }

  function build() {
    /* POS */
    const pos = section("adm-sec-register", "Point of sale", "Register");
    const reload = el("button", "ghost", "Reload"); reload.type = "button"; reload.addEventListener("click", () => guard(loadAll)); pos.head.append(reload);
    const wrap = el("div", "pos-wrap"), left = el("div", "pos-left"), right = el("div", "pos-right");
    ui.search = input("search", { placeholder: "Search products or SKU…", "aria-label": "Search products", autocomplete: "off" });
    ui.search.addEventListener("input", () => { term = ui.search.value.trim(); renderGrid(); });
    ui.grid = el("div", "pos-grid");
    left.append(ui.search, ui.grid);
    // custom item
    const cu = el("form", "pos-custom"); const cn = input("text", { placeholder: "Custom item (e.g. Service fee)", maxlength: "90", "aria-label": "Custom item name" }), cp = input("number", { placeholder: "₱ price", min: "0", step: "0.01", inputmode: "decimal", "aria-label": "Custom item price" }), cb = el("button", "ghost", "Add"); cb.type = "submit";
    cu.append(cn, cp, cb);
    cu.addEventListener("submit", (e) => { e.preventDefault(); const price = Number(cp.value), name = cn.value.trim(); if (!name || !(price >= 0) || cp.value === "") return say("Give the custom item a name and a price."); cart.push({ key: "c" + Date.now(), item_id: null, title: name, price, qty: 1, max: null }); cn.value = cp.value = ""; say(""); renderCart(); });
    ui.lines = el("div", "pos-lines");
    ui.discount = input("number", { min: "0", step: "0.01", inputmode: "decimal", placeholder: "0" }); ui.discount.addEventListener("input", renderCart);
    ui.sub = el("b"); ui.total = el("b", "pos-grand");
    const mrow = el("div", "pos-methods"); mrow.setAttribute("role", "group"); mrow.setAttribute("aria-label", "Payment method");
    METHODS.forEach(([k, label]) => { const b = el("button", "ghost", label); b.type = "button"; b.setAttribute("aria-pressed", String(k === method)); b.addEventListener("click", () => { method = k; mrow.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); renderCart(); }); mrow.append(b); });
    ui.cash = input("number", { min: "0", step: "0.01", inputmode: "decimal", placeholder: "Cash received" }); ui.cash.addEventListener("input", renderCart);
    const exact = el("button", "ghost", "Exact"); exact.type = "button"; exact.addEventListener("click", () => { ui.cash.value = totals().total || ""; renderCart(); });
    ui.cashRow = el("div", "pos-cash"); ui.cashRow.append(ui.cash, exact);
    ui.change = el("p", "pos-change");
    ui.customer = input("text", { maxlength: "80", placeholder: "Customer (optional)", "aria-label": "Customer name" });
    ui.note = input("text", { maxlength: "200", placeholder: "Note (optional)", "aria-label": "Sale note" });
    ui.charge = el("button", "primary pos-charge", "Charge"); ui.charge.type = "button"; ui.charge.addEventListener("click", charge);
    const clear = el("button", "ghost", "Clear sale"); clear.type = "button"; clear.addEventListener("click", () => { cart = []; renderCart(); });
    const sumBox = el("div", "pos-sum");
    const r1 = el("div", "pos-sumrow"); r1.append(el("span", "", "Subtotal"), ui.sub);
    const r2 = el("label", "pos-sumrow"); r2.append(el("span", "", "Discount (₱)"), ui.discount);
    const r3 = el("div", "pos-sumrow big"); r3.append(el("span", "", "Total"), ui.total);
    sumBox.append(r1, r2, r3);
    ui.receipt = el("div", "pos-receipt"); ui.receipt.hidden = true; ui.receiptText = el("pre"); const cp2 = el("button", "ghost", "Copy receipt"); cp2.type = "button";
    cp2.addEventListener("click", async () => { try { await navigator.clipboard.writeText(lastReceipt || ""); say("Receipt copied.", true); } catch { say("Copy failed — select the receipt text manually."); } });
    const nw = el("button", "ghost", "Dismiss"); nw.type = "button"; nw.addEventListener("click", () => { lastReceipt = null; showReceipt(); });
    const ra = el("div", "adm-btns"); ra.append(cp2, nw); ui.receipt.append(el("h3", "", "Last receipt"), ui.receiptText, ra);
    const cartHead = el("div", "pos-carthead"); cartHead.append(el("h3", "", "Current sale"), clear);
    right.append(cartHead, ui.lines, cu, sumBox, mrow, ui.cashRow, ui.change, ui.customer, ui.note, ui.charge, ui.receipt);
    wrap.append(left, right); pos.s.append(wrap);

    /* Inventory */
    const iv = section("adm-sec-stock", "Stock control", "Inventory");
    ui.invKpis = el("div", "adm-shop-overview"); ui.invSearch = input("search", { placeholder: "Search by name or SKU…", "aria-label": "Search inventory", autocomplete: "off" }); ui.invSearch.addEventListener("input", renderInventory);
    const sel = document.createElement("select"); sel.setAttribute("aria-label", "Filter by stock status");
    [["all", "All products"], ["low", "Low stock"], ["out", "Out of stock"], ["ok", "In stock"], ["untracked", "Not tracked"]].forEach(([v, l]) => { const o = document.createElement("option"); o.value = v; o.textContent = l; sel.append(o); });
    sel.addEventListener("change", () => { invFilter = sel.value; renderInventory(); });
    const ctl = el("div", "adm-shop-controls"); ctl.append(ui.invSearch, sel);
    ui.invList = el("div", "inv-list"); ui.moves = el("div", "mv-list");
    const mh = el("h3", "sub-h", "Recent stock changes");
    iv.s.append(ui.invKpis, ctl, ui.invList, mh, ui.moves);

    /* Sales dashboard */
    const sd = section("adm-sec-salesdash", "Shop performance", "Sales dashboard");
    ui.salesKpis = el("div", "adm-shop-overview");
    ui.bars = el("div", "bars"); const chart = el("div", "dash-card"); chart.append(el("h3", "sub-h", "Revenue, last 14 days"), ui.bars);
    ui.top = el("div"); ui.pay = el("div"); ui.watch = el("div");
    const c1 = el("div", "dash-card"); c1.append(el("h3", "sub-h", "Top sellers (30 days)"), ui.top);
    const c2 = el("div", "dash-card"); c2.append(el("h3", "sub-h", "Payment methods"), ui.pay);
    const c3 = el("div", "dash-card"); c3.append(el("h3", "sub-h", "Low-stock watchlist"), ui.watch);
    const grid = el("div", "dash-grid"); grid.append(c1, c2, c3);
    ui.hist = el("div", "sale-list");
    sd.s.append(ui.salesKpis, chart, grid, el("h3", "sub-h", "Recent sales"), ui.hist);

    /* Stock dialog */
    const d = document.createElement("dialog"); d.className = "adm-confirm inv-dialog"; d.setAttribute("aria-labelledby", "inv-dlg-title");
    const f = document.createElement("form"); f.className = "adm-confirm-card inv-form";
    ui.dtitle = el("h2"); ui.dtitle.id = "inv-dlg-title"; ui.dstock = el("p", "sub"); ui.derr = el("p", "msg"); ui.derr.setAttribute("role", "alert");
    const reasons = document.createElement("select"); reasons.name = "reason"; [["restock", "Restock (received stock)"], ["adjust", "Correction / count"], ["damaged", "Damaged or lost"]].forEach(([v, l]) => { const o = document.createElement("option"); o.value = v; o.textContent = l; reasons.append(o); });
    const delta = input("number", { name: "delta", step: "1", inputmode: "numeric", placeholder: "e.g. 10 or -2" });
    const note = input("text", { name: "note", maxlength: "200", placeholder: "Optional note" });
    const sku = input("text", { name: "sku", maxlength: "40", placeholder: "Optional" });
    const cost = input("number", { name: "cost", min: "0", step: "0.01", inputmode: "decimal", placeholder: "What you paid, per unit" });
    const low = input("number", { name: "low", min: "0", step: "1", inputmode: "numeric" });
    const grid2 = el("div", "adm-form-grid");
    grid2.append(field("Change stock by", delta, "Positive adds, negative removes."), field("Reason", reasons), field("Note", note), field("SKU", sku), field("Cost per unit (₱)", cost), field("Low-stock alert at", low));
    const save = el("button", "primary", "Save"), cancel = el("button", "ghost", "Cancel"); save.type = "submit"; cancel.type = "button"; cancel.addEventListener("click", () => d.close());
    const bt = el("div", "adm-btns"); bt.append(save, cancel);
    f.append(el("p", "eyebrow", "Manage stock"), ui.dtitle, ui.dstock, grid2, ui.derr, bt); f.addEventListener("submit", saveStock);
    d.append(f); document.body.append(d); ui.dialog = d; ui.dform = f;
    built = true;
  }

  /* Opt-in switch: affiliate products are tracked as clicks in the analytics panels; POS + inventory are only for products Larck owns. */
  const PREF = "jcs_admin_own_tools";
  const enabled = () => { try { return localStorage.getItem(PREF) === "1"; } catch { return false; } };
  const setClass = (on) => { const app = $("adm-app"); if (app) app.classList.toggle("own-tools-on", on); };
  let toggleBuilt = false;
  function buildToggle() {
    const anchor = $("adm-sec-register"); if (!anchor || toggleBuilt) return;
    const card = el("section", "card own-tools-card"); card.id = "adm-own-tools"; card.setAttribute("aria-label", "Own-product tools");
    const label = el("label", "own-tools-label"), cb = input("checkbox", { id: "adm-own-tools-toggle" });
    const text = el("span", "own-tools-text"); text.append(el("b", "", "I sell my own products (POS & inventory)"), el("small", "", "Off by default. Affiliate products are tracked as clicks in the analytics above, since you don't hold their stock. Turn this on when you have products of your own to sell and count."));
    cb.checked = enabled(); label.append(cb, text); card.append(label); anchor.before(card); toggleBuilt = true;
    cb.addEventListener("change", async () => {
      try { localStorage.setItem(PREF, cb.checked ? "1" : "0"); } catch { /* preference just won't persist */ }
      setClass(cb.checked);
      if (cb.checked) { if (!built) build(); try { await loadAll(); } catch (e) { say("POS and inventory could not load: " + e.message); } }
    });
  }

  window.AdminRegister = {
    async init(rpcFn, confirmFn, sayFn, whenFn) {
      rpc = rpcFn; confirmAction = confirmFn; say = sayFn; when = whenFn;
      buildToggle(); setClass(enabled());
      if (!enabled()) return;
      if (!built) build();
      try { await loadAll(); } catch (e) { say("POS and inventory could not load: " + e.message); }
    },
  };
})();
