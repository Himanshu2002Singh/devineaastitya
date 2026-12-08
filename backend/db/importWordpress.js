// Loads the catalogue scraped from the old WordPress/WooCommerce site (wordpress-export/*.json, taken from its public
// Store API and REST API) into MySQL: categories, products, content pages and blog posts. Photos were downloaded
// to uploads/ with the same folders WordPress used. Safe to run again: everything is matched by slug and updated.
// Usage: npm run db:import
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setupDatabase } from './createDatabase.js';
import { closeDb, query, transaction } from './pool.js';
import * as Page from '../models/page.model.js';
import * as Product from '../models/product.model.js';
import { cleanHtml, decodeEntities, textToHtml } from '../utils/html.js';
import { UPLOAD_DIR } from '../utils/uploads.js';

const SCRAPE = fileURLToPath(new URL('./wordpress-export/', import.meta.url));
const read = name => JSON.parse(readFileSync(path.join(SCRAPE, name), 'utf8'));
const readIf = name => (existsSync(path.join(SCRAPE, name)) ? read(name) : []);
const SKIP_PAGES = new Set(['home', 'cart', 'checkout', 'my-account', 'shop', 'wishlist', 'order-thank-you', 'dos-donts', 'contact-us']);

const decodeSlug = slug => { try { return decodeURIComponent(slug); } catch { return slug; } };
const name = text => decodeEntities(text).replace(/\s+/g, ' ').trim();

// A WordPress photo as served from our own uploads folder: downloaded now if it isn't there yet and the old
// site still answers, else left pointing at the old site.
async function fetchPhoto(url) {
  if (!url.includes('/wp-content/uploads/')) return url;
  const relative = url.split('/wp-content/uploads/')[1].split('?')[0];
  const file = path.join(UPLOAD_DIR, relative);
  if (!existsSync(file)) {
    try {
      const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20_000) });
      if (!response.ok) return url;
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, Buffer.from(await response.arrayBuffer()));
    } catch {
      return url;
    }
  }
  return `/uploads/${relative}`;
}

// The ~600–800px wide copy WordPress made of each photo, else the original.
function pickImage(image) {
  const sized = (image.srcset ?? '').split(',').map(s => s.trim().split(' ')).find(([, width]) => /^(5|6|7)\d\dw$/.test(width ?? ''));
  return fetchPhoto(sized ? sized[0] : image.src);
}

// Links to the old site become links within this one (https://divineeasstitva.com/shop/ -> /shop/), and links to
// its photos point at our copy when we have one.
const OLD_SITE = /^https?:\/\/(www\.)?divineeasstitva\.com(?=\/|$)/i;
function siteUrl(url) {
  if (url.includes('/wp-content/uploads/')) {
    const relative = url.split('/wp-content/uploads/')[1].split('?')[0];
    return existsSync(path.join(UPLOAD_DIR, relative)) ? `/uploads/${relative}` : url;
  }
  return OLD_SITE.test(url) ? url.replace(OLD_SITE, '') || '/' : url;
}

// Elementor galleries hold each photo as <a href="full.jpg"><div data-thumbnail="full.jpg" data-width data-height>,
// with no <img>, so the photos would be lost. Each becomes a real image: WordPress's 1024px copy when it made one.
const GALLERY_ITEM = /<div\b[^>]*\bdata-thumbnail="([^"]+)"[^>]*\bdata-width="(\d+)"[^>]*\bdata-height="(\d+)"[^>]*>\s*<\/div>/g;
function sizedCopy(url, width, height) {
  if (Math.max(width, height) <= 1024) return url;
  const size = width >= height ? `1024x${Math.round((height * 1024) / width)}` : `${Math.round((width * 1024) / height)}x1024`;
  return url.replace(/(-scaled)?(\.[a-z]+)$/i, `-${size}$2`);
}

async function cleanPageHtml(html) {
  const local = new Map(); // old address -> our address
  for (const [, src, width, height] of String(html).matchAll(GALLERY_ITEM)) {
    const full = decodeEntities(src);
    if (local.has(full)) continue;
    let photo = await fetchPhoto(sizedCopy(full, Number(width), Number(height)));
    if (!photo.startsWith('/uploads/')) photo = await fetchPhoto(full);
    local.set(full, photo);
  }
  const withImages = String(html).replace(GALLERY_ITEM, (tag, src) => `<img src="${src}" alt="">`);
  const sources = [...withImages.matchAll(/<(?:img[^>]+src|a[^>]+href)="([^"]+\/wp-content\/uploads\/[^"]+)"/g)].map(m => decodeEntities(m[1]));
  for (const src of new Set(sources)) if (!local.has(src)) local.set(src, await fetchPhoto(src));
  return cleanHtml(withImages, { rewriteUrl: url => local.get(url) ?? siteUrl(url) });
}

// The Do's & Don'ts page lists them per category ("Rudraksha", "Crystals", ...).
function guidanceByCategory(pages) {
  const html = pages.find(page => page.slug === 'dos-donts')?.content.rendered ?? '';
  const result = {};
  for (const block of html.split(/class="dos-donts-block"/).slice(1)) {
    const title = name((block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/) ?? [])[1]?.replace(/<[^>]+>/g, '') ?? '');
    const items = part => [...(block.split(/class="donts-box"/)[part] ?? '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(m => name(m[1].replace(/<[^>]+>/g, '')));
    if (title) result[title.toLowerCase()] = { dos: items(0), donts: items(1) };
  }
  return result;
}

console.log(await setupDatabase());

// ---------- Categories ----------
const wpCategories = [...readIf('pc1.json'), ...readIf('pc2.json')];
const storeCategories = new Map(readIf('cats.json').map(c => [c.id, c]));
const pages = read('pages_full.json');
const guidance = guidanceByCategory(pages);
const categoryIds = new Map(); // WordPress id -> our id
const pending = [...wpCategories];
while (pending.length) {
  const index = pending.findIndex(c => !c.parent || categoryIds.has(c.parent) || !wpCategories.some(p => p.id === c.parent));
  const [category] = pending.splice(index === -1 ? 0 : index, 1);
  const title = name(category.name);
  const rules = !category.parent ? guidance[title.toLowerCase()] : null;
  const image = storeCategories.get(category.id)?.image;
  const values = [
    categoryIds.get(category.parent) ?? null, title, decodeSlug(category.slug), textToHtml(decodeEntities(category.description)),
    image ? await pickImage(image) : null, JSON.stringify(rules?.dos ?? []), JSON.stringify(rules?.donts ?? []), category.menu_order ?? 0,
  ];
  await query(
    `INSERT INTO categories (parent_id, name, slug, description, image, dos, donts, sort_order) VALUES (?)
     ON DUPLICATE KEY UPDATE parent_id = VALUES(parent_id), name = VALUES(name), description = VALUES(description),
       image = VALUES(image), dos = VALUES(dos), donts = VALUES(donts), sort_order = VALUES(sort_order), id = LAST_INSERT_ID(id)`,
    [values],
  );
  const [{ id }] = await query('SELECT id FROM categories WHERE slug = ?', [decodeSlug(category.slug)]);
  categoryIds.set(category.id, id);
}
console.log(`Categories: ${categoryIds.size}`);

// ---------- Products ----------
let wpProducts = [];
for (let page = 1; existsSync(path.join(SCRAPE, `p${page}.json`)); page++) wpProducts = wpProducts.concat(read(`p${page}.json`));
// Products the old home page showcased start out "featured", so the new home page rows show the same picks.
const homeHtml = existsSync(path.join(SCRAPE, 'home.html')) ? readFileSync(path.join(SCRAPE, 'home.html'), 'utf8') : '';
const homePicks = new Set([...homeHtml.matchAll(/href="https:\/\/divineeasstitva\.com\/product\/([^/"?#]+)/g)].map(m => decodeSlug(m[1])));
const variations = new Map(['v1.json', 'v2.json'].filter(f => existsSync(path.join(SCRAPE, f))).map(f => { const v = read(f); return [v.id, v]; }));

function productRow(product, overrides = {}) {
  const attributes = product.attributes.filter(a => !a.has_variations).flatMap(a => a.terms.map(term => ({ name: name(a.name), value: name(term.name) })));
  return {
    name: name(product.name),
    slug: decodeSlug(product.slug),
    sku: product.sku ? name(product.sku) : null, // WordPress sends “–” as &#8211;
    short_description: cleanHtml(product.short_description, { rewriteUrl: siteUrl }) || null,
    description: cleanHtml(product.description, { rewriteUrl: siteUrl }) || null,
    price: Number(product.prices.price),
    regular_price: Number(product.prices.regular_price) || null,
    stock: product.low_stock_remaining ?? null,
    is_active: 1,
    is_featured: homePicks.has(decodeSlug(product.slug)) ? 1 : 0,
    categoryIds: product.categories.map(c => categoryIds.get(c.id)).filter(Boolean),
    attributes,
    ...overrides,
  };
}

// A product with options (only Shri Shaligram, by weight) becomes one product per option.
const rows = [];
for (const product of wpProducts) {
  const images = [];
  for (const image of product.images) images.push(await pickImage(image));
  if (product.type !== 'variable') {
    rows.push(productRow(product, { images }));
    continue;
  }
  for (const [i, variation] of product.variations.entries()) {
    const v = variations.get(variation.id);
    const label = variation.attributes.map(a => a.value).join(' ');
    rows.push(productRow(product, {
      images,
      name: `${name(product.name)} – ${label}`,
      slug: i === 0 ? decodeSlug(product.slug) : `${decodeSlug(product.slug)}-${label.toLowerCase()}`,
      sku: v?.sku ? `${name(v.sku)}-${label}` : null,
      price: Number(v?.prices.price ?? product.prices.price),
      regular_price: Number(v?.prices.regular_price ?? product.prices.regular_price) || null,
    }));
  }
}

// The Store API lists newest first; keep that order as "latest".
const now = Date.now();
await transaction(async connection => {
  for (const [i, row] of rows.entries()) {
    const id = await Product.upsertBySlug(connection, row);
    await connection.query('UPDATE products SET created_at = ? WHERE id = ?', [new Date(now - i * 60_000), id]);
  }
});
console.log(`Products: ${rows.length}`);

// ---------- Pages and blog posts ----------
let pageCount = 0;
for (const page of pages) {
  if (SKIP_PAGES.has(page.slug)) continue;
  await Page.upsertBySlug({ slug: decodeSlug(page.slug), title: name(page.title.rendered), kind: 'page', content: await cleanPageHtml(page.content.rendered) });
  pageCount++;
}
for (const post of readIf('posts.json')) {
  const content = await cleanPageHtml(post.content.rendered);
  await Page.upsertBySlug({
    slug: decodeSlug(post.slug), title: name(post.title.rendered), kind: 'blog',
    excerpt: name(post.excerpt.rendered.replace(/<[^>]+>/g, '')).slice(0, 400),
    image: (content.match(/<img src="([^"]+)"/) ?? [])[1] ?? null,
    content, published_at: new Date(post.date),
  });
  pageCount++;
}
console.log(`Pages and posts: ${pageCount}`);
await closeDb();
