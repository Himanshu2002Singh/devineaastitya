// Adds and re-prices products from the shop's Excel price list (sheets like Gemstone, Rudraksha, Crystals).
//
// A sheet is found by its heading row: every "SKU Code" heading starts a block of columns, so a sheet can hold
// several lists side by side (the Rudraksha sheet has Nepal, Indonesia and India next to each other).
//
// Each row is matched to a store product by SKU. SKUs are compared without case, spaces, dash style or HTML
// entities, because the products copied from WordPress have SKUs like "C Amy &#8211; Wear B8mm-1.1" where the
// sheet says "C Amy - Wear B8mm-1.1".
//   - A matched product only gets its price (and MRP) from the sheet. Its photos and text stay as they are, and
//     a row with no price leaves its price alone.
//   - An unmatched row becomes a new product without photos. A row with no price gets ₹0 and stays hidden from the
//     store, so nobody can order it before a price is set.
// Repeated SKUs (in the file, or shared by several store products) are skipped and listed in the report.
import readExcel from 'read-excel-file/node';
import { query, transaction } from '../db/pool.js';
import * as Product from '../models/product.model.js';
import { HttpError } from '../utils/HttpError.js';
import { decodeEntities } from '../utils/html.js';
import { slugify } from '../validators/fields.js';

const clean = value => decodeEntities(String(value ?? '')).replace(/\s+/g, ' ').trim();
const escape = value => clean(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const positive = value => {
  const parsed = Number(clean(value).replace(/[₹,]/g, ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};
const oneDecimal = value => Math.round(value * 10) / 10;
// Prices are whole rupees: the sheet's formulas give values like 21604.000000000004.
const rupeesToPaise = rupees => Math.round(rupees) * 100;

// The SKU as it is compared: no case, spaces, entities or dash style.
const skuKey = sku => clean(sku).toLowerCase().replace(/[‐-―−]/g, '-').replace(/\s+/g, '');
// The SKU's words ("C Amy - Wear BTumble-1.3" gives c, amy, wear, btumble, 1, 3).
const skuWords = sku => clean(sku).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// Words without digits, at least three of them, else null.
const kindOf = sku => {
  const words = skuWords(sku).filter(word => !/\d/.test(word));
  return words.length >= 3 ? words.join(' ') : null;
};

const HEADINGS = {
  name: h => h.startsWith('important gems'),
  country: h => h === 'country of origin',
  category: h => h === 'category',
  onlinePrice: h => h.includes('online price'),
  mrp: h => h === 'market price',
  carat: h => h.startsWith('wt - in carat'),
  ratti: h => h.startsWith('wt - in ratti'),
  grams: h => h === 'wt in grams',
  perRatti: h => h.startsWith('price/'),
  stock: h => h === 'stock',
};
const isHeading = h => h === 'sku code' || h === 'product tag' || Object.values(HEADINGS).some(test => test(h));

// The columns of each block in a heading row.
function blocksOf(headingRow) {
  const headings = headingRow.map(cell => clean(cell).toLowerCase());
  const skuColumns = headings.flatMap((h, i) => (h === 'sku code' ? [i] : []));
  return skuColumns.map((sku, k) => {
    const from = k === 0 ? 0 : skuColumns[k - 1] + 2;
    const to = k + 1 < skuColumns.length ? skuColumns[k + 1] - 2 : headings.length;
    const find = test => {
      for (let i = from; i < to; i++) if (test(headings[i])) return i;
      return -1;
    };
    const tag = headings[sku + 1] === 'product tag' ? sku + 1 : -1;
    const named = find(HEADINGS.name);
    const online = find(HEADINGS.onlinePrice);
    // A word above the block that isn't a heading names the block's country ("Nepal" on the Rudraksha sheet).
    const label = sku >= 2 && from <= sku - 2 ? clean(headingRow[sku - 2]) : '';
    return {
      sku, tag,
      // The name column, else the column just before the SKU ("Crystal", "Normal Beads").
      name: named >= 0 ? named : sku > 0 && !isHeading(headings[sku - 1]) && headings[sku - 1] ? sku - 1 : -1,
      nameHasSerial: named >= 0, // "TURQUOISE ie फ़िरोज़ा 2": the number counts the rows, it isn't part of the name
      // The price is "Our Online Price", else the unnamed column after Product Tag (Crystals).
      price: online >= 0 ? online : tag >= 0 && tag + 1 < to && !headings[tag + 1] ? tag + 1 : -1,
      mrp: find(HEADINGS.mrp),
      country: find(HEADINGS.country),
      blockCountry: label && !isHeading(label.toLowerCase()) ? label : '',
      category: find(HEADINGS.category),
      carat: find(HEADINGS.carat),
      ratti: find(HEADINGS.ratti),
      grams: find(HEADINGS.grams),
      perRatti: find(HEADINGS.perRatti),
      stock: find(HEADINGS.stock),
    };
  });
}

function readSheet({ sheet, data }, report) {
  const start = data.findIndex(row => row.some(cell => clean(cell).toLowerCase() === 'sku code'));
  if (start < 0) {
    report.ignoredSheets.push(sheet);
    return [];
  }
  const rows = [];
  for (const block of blocksOf(data[start])) {
    const carried = { country: block.blockCountry, category: '' }; // a group's first row names them, the rows below are blank
    for (let i = start + 1; i < data.length; i++) {
      const row = data[i];
      const cell = column => (column >= 0 ? clean(row[column]) : '');
      if (cell(block.country)) carried.country = cell(block.country);
      if (cell(block.category)) carried.category = cell(block.category);
      const sku = cell(block.sku);
      const tag = cell(block.tag);
      if ((!sku && !tag) || sku.toLowerCase() === 'sku code') continue; // spacing, section titles, a repeated heading
      const rawName = cell(block.name);
      const name = block.nameHasSerial ? rawName.replace(/\s+\d+$/, '') : rawName;
      const label = name || tag || sku;
      if (!sku) {
        report.skipped.push({ sheet, row: i + 1, name: label, reason: 'No SKU code' });
        continue;
      }
      if (sku.length > 120) {
        report.skipped.push({ sheet, row: i + 1, name: label, reason: 'SKU longer than 120 characters' });
        continue;
      }
      const ratti = positive(row[block.ratti]);
      const stockCell = cell(block.stock);
      rows.push({
        sheet, row: i + 1, sku, tag, name, label, listCountry: block.blockCountry,
        price: block.price >= 0 ? positive(row[block.price]) : null,
        mrp: block.mrp >= 0 ? positive(row[block.mrp]) : undefined, // undefined: the sheet has no MRP column
        country: carried.country,
        category: carried.category,
        ratti,
        // A weighed stone is one piece; other items aren't counted unless the sheet has a Stock column.
        stock: stockCell !== '' ? Math.max(0, Math.floor(Number(stockCell) || 0)) : ratti ? 1 : null,
        details: [
          ['Country of origin', carried.country],
          ['Weight (ratti)', ratti && oneDecimal(ratti)],
          ['Weight (carat)', positive(row[block.carat])],
          ['Weight (grams)', positive(row[block.grams])],
          ['Price per ratti (₹)', positive(row[block.perRatti]) && Math.round(positive(row[block.perRatti]))],
        ].filter(([, value]) => value),
      });
    }
  }
  return rows;
}

async function readWorkbook(buffer) {
  let sheets;
  try {
    sheets = await readExcel(buffer);
  } catch {
    throw new HttpError(400, 'This file couldn’t be read. Upload an Excel .xlsx file.');
  }
  const report = { skipped: [], ignoredSheets: [] };
  const rows = sheets.flatMap(sheet => readSheet(sheet, report));
  if (!rows.length) throw new HttpError(400, 'No products found. The sheets need “SKU Code” and “Product Tag” columns.');
  return { rows, report };
}

// The store's categories, with a way to ask which ones sit under a given one.
async function loadCategories() {
  const categories = await query('SELECT id, name, parent_id FROM categories');
  const byId = new Map(categories.map(c => [c.id, c]));
  const ancestors = category => {
    const names = [];
    for (let c = byId.get(category.parent_id); c; c = byId.get(c.parent_id)) names.push(c.name.toLowerCase());
    return names;
  };
  const under = top => categories.filter(c => c.id !== top.id && ancestors(c).includes(top.name.toLowerCase()));
  return { categories, ancestors, under };
}

// Categories for a new product that has no close match in the store: the top category the sheet is named after
// ("Gemstone" → Gems), plus the categories under it named by the row (its Category, its country, its name, or a
// word of its SKU like "Wear" for "WEAR the Energy"). A name found in several places is only used where the row's
// country is one of its parents, so "15 Mukhi" from the Nepal list goes to Nepal's 15 Mukhi.
function guessCategories(row, { categories, ancestors, under }) {
  const sheet = row.sheet.toLowerCase();
  const top = categories.find(c => !c.parent_id && sheet.startsWith(c.name.toLowerCase().replace(/s$/, '')));
  if (!top) return [];
  const below = under(top);
  const ids = [top.id];
  const country = row.country.toLowerCase();
  for (const text of [row.category, row.country, row.name]) {
    const matches = below.filter(c => c.name.toLowerCase() === text.toLowerCase());
    const inCountry = matches.filter(c => ancestors(c).includes(country));
    const pick = inCountry.length ? inCountry : matches.length === 1 ? matches : [];
    ids.push(...pick.map(c => c.id));
  }
  const words = new Set(skuWords(row.sku));
  ids.push(...below.filter(c => words.has(c.name.toLowerCase().split(' ')[0])).map(c => c.id));
  return [...new Set(ids)];
}

function newProductName(row, closest) {
  // A stone like an existing one takes that product's name with its own weight: "Moonga ie Red Coral ( Italian ) – 8.5 ratti".
  const weighed = /\d+(?:\.\d+)?(\s*)ratti/i;
  if (closest && row.ratti && weighed.test(closest.name)) return closest.name.replace(weighed, `${oneDecimal(row.ratti)}$1Ratti`);
  if (row.ratti) return `${row.name || row.tag} – ${oneDecimal(row.ratti)} Ratti`;
  if (row.name && row.listCountry) {
    // A Rudraksha bead: "15 Mukhi Rudraksha – Nepal"
    const kind = row.name.toLowerCase().includes(row.sheet.toLowerCase()) ? '' : ` ${row.sheet}`;
    return `${row.name}${kind} – ${row.listCountry}`;
  }
  // A crystal: the stone, then the tag after its short code ("Amy-Brazil-8mm" → "Amythest – Brazil – 8mm").
  const parts = row.tag.split('-').map(part => part.trim()).filter(Boolean);
  if (row.name && parts.length > 1) return `${row.name} – ${parts.slice(1).join(' – ')}`;
  return row.name || row.tag || row.sku;
}

// options: isActive (show new priced products in the store), dryRun (only report what would happen).
export async function importProducts(buffer, { isActive, dryRun }) {
  const { rows, report } = await readWorkbook(buffer);
  const categoryData = await loadCategories();

  const existing = await query('SELECT id, name, sku, slug, price, regular_price FROM products');
  const links = await Product.categoryIdsOf(existing.map(p => p.id));
  const bySku = new Map();
  for (const product of existing) {
    if (!product.sku) continue;
    const key = skuKey(product.sku);
    bySku.set(key, [...(bySku.get(key) ?? []), product]);
  }
  const slugs = new Set(existing.map(p => p.slug));
  // An existing product of the same kind: its SKU has the same words once serial numbers and sizes are left out
  // ("G 9Ratna Moonga 1.02 Italy 8.5 ratti" and "G 9Ratna Moonga 1.01 Italy 7.9 ratti" both give g moonga italy
  // ratti). Of several, the one named like most of them, since a few old products carry another product's name.
  // Rudraksha lists are told apart only by a country code, so they don't use this.
  const kinds = new Map();
  for (const product of existing) {
    if (!product.sku) continue;
    const kind = kindOf(product.sku);
    if (kind) kinds.set(kind, [...(kinds.get(kind) ?? []), product]);
  }
  const sameKind = row => {
    const siblings = row.listCountry ? null : kinds.get(kindOf(row.sku));
    if (!siblings) return null;
    const byTemplate = new Map();
    for (const product of siblings) {
      const template = product.name.replace(/\d+(?:\.\d+)?/g, '#').toLowerCase();
      byTemplate.set(template, [...(byTemplate.get(template) ?? []), product]);
    }
    return [...byTemplate.values()].sort((a, b) => b.length - a.length)[0][0];
  };

  const creates = [];
  const updates = [];
  const priceChanges = [];
  let unchanged = 0;
  const firstRow = new Map();
  for (const row of rows) {
    const skip = reason => report.skipped.push({ sheet: row.sheet, row: row.row, name: row.label, reason });
    const key = skuKey(row.sku);
    if (firstRow.has(key)) {
      const first = firstRow.get(key);
      skip(`Same SKU as ${first.sheet} row ${first.row}`);
      continue;
    }
    firstRow.set(key, row);
    const price = row.price == null ? null : rupeesToPaise(row.price);
    const mrp = row.mrp == null ? row.mrp : rupeesToPaise(row.mrp);

    const matches = bySku.get(key) ?? [];
    if (matches.length > 1) {
      skip(`${matches.length} store products share this SKU`);
      continue;
    }
    if (matches.length === 1) {
      const product = matches[0];
      const newPrice = price ?? product.price;
      // The MRP must stay at or above the price: take the sheet's, else keep the old one if it still is.
      const candidate = mrp === undefined ? product.regular_price : mrp;
      const newMrp = candidate != null && candidate >= newPrice ? candidate : product.regular_price != null && product.regular_price >= newPrice ? product.regular_price : null;
      if (newPrice === product.price && newMrp === product.regular_price) {
        unchanged++;
        continue;
      }
      updates.push({ id: product.id, price: newPrice, regularPrice: newMrp });
      if (newPrice !== product.price) priceChanges.push({ sku: row.sku, name: product.name, from: product.price / 100, to: newPrice / 100 });
      continue;
    }

    const closest = sameKind(row);
    const categoryIds = closest ? links[closest.id] ?? [] : guessCategories(row, categoryData);
    if (!categoryIds.length) {
      skip('No matching category in the store');
      continue;
    }
    const name = newProductName(row, closest).slice(0, 255);
    const base = slugify(name) || slugify(row.sku) || 'product';
    let slug = base;
    for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
    slugs.add(slug);
    creates.push({
      name, slug, sku: row.sku,
      short_description: row.details.length ? `<ul>${row.details.map(([label, value]) => `<li>${label}: ${escape(value)}</li>`).join('')}</ul>` : null,
      description: null,
      price: price ?? 0,
      regular_price: price && mrp && mrp >= price ? mrp : null,
      stock: row.stock,
      images: [],
      is_active: isActive && price ? 1 : 0,
      is_featured: 0,
      categoryIds,
      attributes: row.country ? [{ name: 'Country of Origin', value: row.country.slice(0, 190) }] : [],
    });
  }

  if (!dryRun) {
    await transaction(async connection => {
      for (const product of creates) await Product.upsertBySlug(connection, product);
      for (const { id, price, regularPrice } of updates) await Product.setPrices(connection, id, price, regularPrice);
    });
  }
  const categoryName = new Map(categoryData.categories.map(c => [c.id, c.name]));
  return {
    dryRun,
    created: creates.length,
    hiddenWithoutPrice: creates.filter(p => !p.price).length,
    updated: updates.length,
    unchanged,
    skipped: report.skipped,
    ignoredSheets: report.ignoredSheets,
    priceChanges,
    newProducts: creates.map(p => ({ name: p.name, sku: p.sku, price: p.price / 100, shown: Boolean(p.is_active), categories: p.categoryIds.map(id => categoryName.get(id)) })),
  };
}
