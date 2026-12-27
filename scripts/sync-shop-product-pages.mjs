import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const site = "https://jolanclarksorillo.site";
const api = "https://gngthfsnqsjynribsbsv.supabase.co/functions/v1/admin-console";
const publishableKey = "sb_publishable_pZSQzOHXAmMvZu9GidcdMw_eQvD-u1p";
const outputRoot = join(process.cwd(), "shop", "p");

const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));
const safeSlug = (value) => /^[a-z0-9][a-z0-9-]{1,79}$/.test(String(value || ""));
const money = (value) => value == null || value === "" ? "" :
  "₱" + Number(value).toLocaleString("en-PH", { maximumFractionDigits: 2 });

const response = await fetch(api, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    apikey: publishableKey,
    Origin: site,
  },
  body: JSON.stringify({ action: "shop-public-list" }),
});
if (!response.ok) throw new Error(`Shop API returned HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
const payload = await response.json();
if (!Array.isArray(payload.items)) throw new Error("Shop API returned an invalid product list.");
const products = payload.items.filter((p) => p.published && safeSlug(p.slug));

await mkdir(outputRoot, { recursive: true });
const expected = new Set();

for (const product of products) {
  const slug = product.slug;
  expected.add(slug);
  const url = `${site}/shop/p/${encodeURIComponent(slug)}/`;
  const title = String(product.title || "Recommended product").slice(0, 90);
  const description = String(product.description || "A product recommendation from Jolan's Shop.").slice(0, 600);
  const image = /^https:\/\//i.test(product.image_url || "")
    ? product.image_url
    : `${site}/img/shop-share-preview.svg`;
  const category = String(product.category || "Recommendation").slice(0, 40);
  const price = money(product.price_php);
  const descriptionText = [description, category, price].filter(Boolean).join(" · ").slice(0, 300);
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(descriptionText);
  const safeImage = escapeHtml(image);
  const safeUrl = escapeHtml(url);
  const safeCategory = escapeHtml(category);
  const safePrice = escapeHtml(price);
  const shopUrl = `${site}/shop/#item-${encodeURIComponent(slug)}`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow,max-image-preview:large">
<title>${safeTitle} | Jolan's Shop</title>
<meta name="description" content="${safeDescription}">
<link rel="canonical" href="${safeUrl}">
<link rel="icon" type="image/svg+xml" href="/img/shop-logo.svg?v=2.0.0">
<meta name="theme-color" content="#F2F4F7">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Jolan's Shop">
<meta property="og:title" content="${safeTitle}">
<meta property="og:description" content="${safeDescription}">
<meta property="og:url" content="${safeUrl}">
<meta property="og:image" content="${safeImage}">
<meta property="og:image:secure_url" content="${safeImage}">
<meta property="og:image:alt" content="${safeTitle}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${safeTitle}">
<meta name="twitter:description" content="${safeDescription}">
<meta name="twitter:image" content="${safeImage}">
<meta name="twitter:image:alt" content="${safeTitle}">
<meta property="product:category" content="${safeCategory}">
${price ? `<meta property="product:price:amount" content="${escapeHtml(String(product.price_php))}"><meta property="product:price:currency" content="PHP">` : ""}
<style>
:root{color-scheme:light dark;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;background:#F2F4F7;color:#202B3A;--page:#F2F4F7;--surface:#FFFFFF;--ink:#202B3A;--muted:#5F6B7A;--line:#D9E0E9;--accent:#315FE8;--accent-ink:#FFFFFF}
*{box-sizing:border-box}
html,body{min-width:0}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:clamp(12px,3vw,28px);background:var(--page);color:var(--ink)}
main{width:min(100%,760px);min-width:0;max-width:100%;overflow:hidden;border:1px solid var(--line);border-radius:24px;background:var(--surface);box-shadow:0 12px 34px rgb(32 43 58 / .08)}
header{display:flex;min-width:0;align-items:center;gap:12px;padding:20px 24px;border-bottom:1px solid var(--line);font-weight:750;font-size:19px}
header img{width:42px;height:42px;border-radius:10px;flex:none}
header span{min-width:0;overflow-wrap:anywhere}
article{min-width:0;padding:clamp(16px,4vw,34px);overflow-wrap:anywhere}
.product-image{display:block;width:100%;max-width:100%;max-height:480px;object-fit:contain;aspect-ratio:1/1;background:var(--page);border-radius:14px}
.category{margin:22px 0 8px;color:var(--accent);font-size:14px;font-weight:650;letter-spacing:0;text-transform:none;overflow-wrap:anywhere}
h1{min-width:0;margin:0;font-size:clamp(27px,5vw,42px);line-height:1.1;letter-spacing:-.035em;overflow-wrap:anywhere}
.description{min-width:0;max-width:100%;color:var(--muted);font-size:16px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}
.price{font-size:25px;font-weight:800;color:var(--accent);margin:18px 0;overflow-wrap:anywhere}
.actions{display:flex;min-width:0;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:24px}
a.button{display:inline-flex;flex:1 1 13rem;min-width:0;max-width:100%;align-items:center;justify-content:center;min-height:50px;padding:.7rem 1rem;border-radius:.7rem;text-decoration:none;font-weight:700;white-space:normal;overflow-wrap:anywhere;text-align:center;line-height:1.35}
.primary{background:var(--accent);color:var(--accent-ink)}
.secondary{border:1px solid var(--line);background:var(--surface);color:var(--ink)}
footer{padding:0 clamp(16px,4vw,24px) 24px;color:var(--muted);font-size:12px;overflow-wrap:anywhere}
@media(prefers-color-scheme:dark){:root{--page:#111827;--surface:#1B2636;--ink:#F1F5F9;--muted:#B6C1D0;--line:#344256;--accent:#91AAFF;--accent-ink:#101827}}
@media(max-width:420px){header{padding:16px;gap:10px}article{padding:16px}a.button{flex-basis:100%;width:100%}}
</style>
</head>
<body>
<main>
<header><img src="/img/shop-logo.svg?v=2.0.0" alt=""><span>Jolan's Shop</span></header>
<article>
<img class="product-image" src="${safeImage}" alt="${safeTitle}" fetchpriority="high">
<p class="category">${safeCategory}</p>
<h1>${safeTitle}</h1>
<p class="description">${escapeHtml(description)}</p>
${price ? `<p class="price">${safePrice}</p>` : ""}
<div class="actions">
<a class="button primary" href="${escapeHtml(shopUrl)}">View in Jolan's Shop</a>
<a class="button secondary" href="/shop/">Browse all products</a>
</div>
</article>
<footer>Product recommendation by Jolan · Affiliate disclosure may apply.</footer>
</main>
</body>
</html>
`;
  const dir = join(outputRoot, slug);
  await mkdir(dir, { recursive: true });
  const file = join(dir, "index.html");
  let previous = "";
  try { previous = await readFile(file, "utf8"); } catch {}
  if (previous !== html) await writeFile(file, html);
}

for (const entry of await readdir(outputRoot, { withFileTypes: true })) {
  if (entry.isDirectory() && !expected.has(entry.name)) {
    await rm(join(outputRoot, entry.name), { recursive: true, force: true });
  }
}
console.log(`Synchronized ${products.length} product share pages.`);
