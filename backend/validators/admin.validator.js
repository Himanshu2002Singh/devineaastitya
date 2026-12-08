import { HttpError } from '../utils/HttpError.js';
import { cleanHtml } from '../utils/html.js';
import { integer, list, rupees, slug, slugify, text } from './fields.js';

const ORDER_STATUSES = ['pending_payment', 'placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
export { ORDER_STATUSES };

const imagePath = value => {
  const clean = text(value, 'Photo', { max: 500 });
  if (!/^(\/uploads\/|https:\/\/)/.test(clean)) throw new HttpError(400, 'Photos must be uploaded files.');
  return clean;
};

export function productInput(body) {
  const name = text(body.name, 'Name');
  const price = rupees(body.price, 'Price');
  const regularPrice = rupees(body.regularPrice, 'Regular price', { required: false });
  if (regularPrice != null && regularPrice < price) throw new HttpError(400, 'Regular price (MRP) can’t be below the selling price.');
  if (!Array.isArray(body.images) || body.images.length > 15) throw new HttpError(400, 'Add up to 15 photos.');
  if (!Array.isArray(body.categoryIds) || !body.categoryIds.length) throw new HttpError(400, 'Pick at least one category.');
  if (!Array.isArray(body.attributes ?? []) || (body.attributes ?? []).length > 60) throw new HttpError(400, 'Too many attributes.');
  return {
    name,
    slug: body.slug ? slug(body.slug) : slugify(name),
    sku: text(body.sku, 'SKU', { max: 120, required: false }),
    short_description: cleanHtml(text(body.shortDescription, 'Short description', { max: 20000, required: false })),
    description: cleanHtml(text(body.description, 'Description', { max: 200000, required: false })),
    price,
    regular_price: regularPrice,
    stock: integer(body.stock, 'Stock', { required: false, max: 100000 }),
    images: body.images.map(imagePath),
    is_active: body.isActive === false ? 0 : 1,
    is_featured: body.isFeatured ? 1 : 0,
    categoryIds: [...new Set(body.categoryIds.map(id => integer(id, 'Category', { min: 1 })))],
    attributes: (body.attributes ?? [])
      .map(a => ({ name: text(a?.name, 'Attribute name', { max: 80, required: false }), value: text(a?.value, 'Attribute value', { max: 190, required: false }) }))
      .filter(a => a.name && a.value),
  };
}

export function categoryInput(body) {
  const name = text(body.name, 'Name', { max: 190 });
  return {
    name,
    slug: body.slug ? slug(body.slug) : slugify(name),
    parent_id: body.parentId ? integer(body.parentId, 'Parent', { min: 1 }) : null,
    description: cleanHtml(text(body.description, 'Description', { max: 50000, required: false })),
    image: body.image ? imagePath(body.image) : null,
    dos: list(body.dos, 'Do’s'),
    donts: list(body.donts, 'Don’ts'),
    sort_order: integer(body.sortOrder ?? 0, 'Sort order', { min: -1000, max: 1000 }),
  };
}

export function pageInput(body) {
  const title = text(body.title, 'Title');
  if (!['page', 'blog'].includes(body.kind ?? 'page')) throw new HttpError(400, 'Kind must be page or blog.');
  return {
    title,
    slug: body.slug ? slug(body.slug) : slugify(title),
    kind: body.kind ?? 'page',
    excerpt: text(body.excerpt, 'Excerpt', { max: 1000, required: false }),
    image: body.image ? imagePath(body.image) : null,
    content: cleanHtml(text(body.content, 'Content', { max: 500000, required: false })) ?? '',
  };
}

export function statusInput(body) {
  if (!ORDER_STATUSES.includes(body.status)) throw new HttpError(400, 'Unknown order status.');
  return body.status;
}
