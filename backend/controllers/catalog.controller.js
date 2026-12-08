// /api/categories and /api/products — the storefront's catalogue.
import * as Product from '../models/product.model.js';
import { categoryIndex } from '../services/catalog.service.js';
import { HttpError } from '../utils/HttpError.js';
import { toPaise } from '../utils/money.js';
import { page as pageNumber } from '../validators/fields.js';
import { categoryDetail, categoryNode } from '../views/category.view.js';
import { productCard, productDetail } from '../views/product.view.js';

// Product cards with the most specific category label for each.
export async function cards(products, index) {
  const links = await Product.categoryIdsOf(products.map(p => p.id));
  return products.map(product => productCard(product, index.deepest(links[product.id] ?? [])));
}

// GET /api/categories — the whole tree, for menus and filter sidebars.
export async function categoryTree(request, response) {
  const index = await categoryIndex();
  response.json({ categories: index.tree().map(categoryNode) });
}

// GET /api/categories/:slug — a category page's header: name, description, photo, breadcrumb and sub-categories.
export async function category(request, response) {
  const index = await categoryIndex();
  const found = index.bySlug.get(request.params.slug);
  if (!found) throw new HttpError(404, 'This category doesn’t exist.');
  response.json({
    category: categoryDetail(found),
    breadcrumbs: index.ancestors(found.id).map(({ name, slug }) => ({ name, slug })),
    children: (index.children.get(found.id) ?? []).map(categoryNode),
  });
}

// ?attr=Ruling Planet|Sun&attr=Size|Large  ->  { 'Ruling Planet': ['Sun'], Size: ['Large'] }
function attributeFilters(raw) {
  const filters = {};
  for (const pair of [raw ?? []].flat().slice(0, 40)) {
    const [name, value] = String(pair).split('|');
    if (name && value) (filters[name] ??= []).push(value);
  }
  return filters;
}

const PREFERRED = ['Size', 'Color', 'Ruling Planet', 'Nakshatra', 'Elements', 'Zodiac', 'Chakra', 'Weight in Ratti', 'Country of Origin'];

// GET /api/products?category=&q=&min=&max=&sort=&page=&attr=
export async function products(request, response) {
  const { category: slug, q, min, max, sort, featured } = request.query;
  const index = await categoryIndex();
  let categoryIds;
  if (slug) {
    const found = index.bySlug.get(String(slug));
    if (!found) throw new HttpError(404, 'This category doesn’t exist.');
    categoryIds = index.descendantIds(found.id);
  }
  const filters = {
    categoryIds,
    search: q ? String(q).slice(0, 100) : null,
    minPrice: min ? toPaise(min) : null,
    maxPrice: max ? toPaise(max) : null,
    attributes: attributeFilters(request.query.attr),
    featured: featured === '1',
  };
  const page = pageNumber(request.query.page);
  const perPage = Math.min(48, Number(request.query.perPage) || 12);
  const [{ rows, total }, facets] = await Promise.all([
    Product.search(filters, { sort: String(sort ?? 'latest'), page, perPage }),
    request.query.facets === '0' ? null : Product.facets(filters),
  ]);
  const grouped = {};
  for (const { name, value, count } of facets?.attributes ?? []) (grouped[name] ??= []).push({ value, count });
  const rank = name => (PREFERRED.includes(name) ? PREFERRED.indexOf(name) : 99);
  response.json({
    items: await cards(rows, index),
    total, page, perPage,
    facets: facets && {
      attributes: Object.entries(grouped).sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b)).map(([name, values]) => ({ name, values })),
      price: { min: (facets.range.min ?? 0) / 100, max: (facets.range.max ?? 0) / 100 },
    },
  });
}

// GET /api/products/:slug — the product page, with related products from the same categories.
export async function product(request, response) {
  const found = await Product.findBySlug(request.params.slug);
  if (!found) throw new HttpError(404, 'This product doesn’t exist or is no longer sold.');
  const index = await categoryIndex();
  const categoryIds = (await Product.categoryIdsOf([found.id]))[found.id] ?? [];
  const deepest = index.deepest(categoryIds);
  const breadcrumbs = deepest ? index.ancestors(deepest.id) : [];
  const attributes = {};
  for (const { name, value } of await Product.attributesOf(found.id)) (attributes[name] ??= []).push(value);
  // Related: the deepest category's siblings and their products (the parent's subtree), else its own categories.
  const relatedPool = deepest?.parent_id ? index.descendantIds(deepest.parent_id) : categoryIds;
  const relatedRows = await Product.related(found.id, relatedPool);
  response.json({
    product: productDetail(found, {
      breadcrumbs,
      attributes: Object.entries(attributes).map(([name, values]) => ({ name, values })),
      guidance: index.guidance(categoryIds),
      about: deepest?.description ? { title: deepest.name, description: deepest.description } : null,
    }),
    related: await cards(relatedRows, index),
  });
}
