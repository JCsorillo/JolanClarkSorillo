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
const products = Array.isArray(payload.items) ? payload.items.filter((p) => p.published && safeSlug(p.slug)) : [];
if (!products.length) throw new Error("No published products returned; refusing to erase existing share pages.");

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
<link rel="icon" type="image/svg+xml" href="/img/shop-logo.svg">
<meta name="theme-color" content="#101512">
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
:root{color-scheme:dark;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;background:#0d100e;color:#f4f7f4}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:28px}
main{width:min(100%,760px);overflow:hidden;border:1px solid #294631;border-radius:28px;background:#151c17;box-shadow:0 24px 80px #0008}
header{display:flex;align-items:center;gap:12px;padding:20px 24px;border-bottom:1px solid #ffffff18;font-weight:800;font-size:19px}
header img{width:42px;height:42px;border-radius:12px}
article{padding:clamp(18px,4vw,34px)}.product-image{display:block;width:100%;max-height:480px;object-fit:contain;aspect-ratio:1/1;background:#0b0e0c;border-radius:18px}
.category{margin:22px 0 8px;color:#77f17a;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
h1{margin:0;font-size:clamp(27px,5vw,42px);line-height:1.1;letter-spacing:-.035em}
.description{color:#c4cec6;font-size:16px;line-height:1.7;white-space:pre-wrap}
.price{font-size:25px;font-weight:850;color:#7cff75;margin:18px 0}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}
a.button{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 20px;border-radius:999px;text-decoration:none;font-weight:800}
.primary{background:#65ee6a;color:#08130a}.secondary{border:1px solid #526558;color:#f4f7f4}
footer{padding:0 24px 24px;color:#87968b;font-size:12px}
</style>
</head>
<body>
<main>
<header><img src="/img/shop-logo.svg" alt=""><span>Jolan's Shop</span></header>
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
