import { query, transaction } from '../db/pool.js';

const parseImages = value => (typeof value === 'string' ? JSON.parse(value) : value ?? []);
const row = product => product && { ...product, images: parseImages(product.images) };

export const SORTS = {
  latest: 'p.created_at DESC, p.id DESC',
  'price-asc': 'p.price ASC, p.id DESC',
  'price-desc': 'p.price DESC, p.id DESC',
  name: 'p.name ASC',
  // Home page rows: products with a photo, the admin's "featured" ones first, then the newest.
  featured: 'JSON_LENGTH(p.images) > 0 DESC, p.is_featured DESC, p.created_at DESC, p.id DESC',
  // Best sellers: units sold in orders that weren't cancelled, then as for "featured".
  popular: `(SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi JOIN orders o ON o.id = oi.order_id
             WHERE oi.product_id = p.id AND o.status <> 'cancelled') DESC,
            JSON_LENGTH(p.images) > 0 DESC, p.is_featured DESC, p.created_at DESC, p.id DESC`,
};

// WHERE clause shared by listing, counting and facets.
// attributes: { 'Ruling Planet': ['Sun', 'Moon'], Size: ['Large'] } — any value within a name, every name.
function where({ categoryIds, search, minPrice, maxPrice, attributes = {}, includeInactive = false, featured = false }) {
  const parts = [];
  const params = [];
  if (!includeInactive) parts.push('p.is_active = 1');
  if (featured) parts.push('p.is_featured = 1');
  if (categoryIds) {
    if (!categoryIds.length) parts.push('FALSE');
    else {
      parts.push('EXISTS (SELECT 1 FROM product_categories pc WHERE pc.product_id = p.id AND pc.category_id IN (?))');
      params.push(categoryIds);
    }
  }
  if (search) {
    parts.push('(p.name LIKE ? OR p.sku LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (minPrice != null) { parts.push('p.price >= ?'); params.push(minPrice); }
  if (maxPrice != null) { parts.push('p.price <= ?'); params.push(maxPrice); }
  for (const [name, values] of Object.entries(attributes)) {
    if (!values.length) continue;
    parts.push('EXISTS (SELECT 1 FROM product_attributes a WHERE a.product_id = p.id AND a.name = ? AND a.value IN (?))');
    params.push(name, values);
  }
  return { sql: parts.length ? `WHERE ${parts.join(' AND ')}` : '', params };
}

export async function search(filters, { sort = 'latest', page = 1, perPage = 12 } = {}) {
  const { sql, params } = where(filters);
  const [{ total }] = await query(`SELECT COUNT(*) AS total FROM products p ${sql}`, params);
  const rows = await query(
    `SELECT p.* FROM products p ${sql} ORDER BY ${SORTS[sort] ?? SORTS.latest} LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`,
    params,
  );
  return { rows: rows.map(row), total };
}

// Filter options for a listing: each attribute value with how many products have it, and the price range.
// Attribute and price filters are left out so every option stays visible while some are ticked.
export async function facets(filters) {
  const { sql, params } = where({ ...filters, attributes: {}, minPrice: null, maxPrice: null });
  const attributes = await query(
    `SELECT a.name, a.value, COUNT(DISTINCT a.product_id) AS count
       FROM product_attributes a JOIN products p ON p.id = a.product_id ${sql}
      GROUP BY a.name, a.value ORDER BY a.name, a.value`,
    params,
  );
  const [range] = await query(`SELECT MIN(p.price) AS min, MAX(p.price) AS max FROM products p ${sql}`, params);
  return { attributes, range };
}

export async function findBySlug(slug, { includeInactive = false } = {}) {
  const [product] = await query(`SELECT * FROM products WHERE slug = ? ${includeInactive ? '' : 'AND is_active = 1'}`, [slug]);
  return row(product) ?? null;
}

export async function findById(id) {
  const [product] = await query('SELECT * FROM products WHERE id = ?', [id]);
  return row(product) ?? null;
}

// { productId: [categoryId, ...] } for the given products.
export async function categoryIdsOf(productIds) {
  if (!productIds.length) return {};
  const rows = await query('SELECT product_id, category_id FROM product_categories WHERE product_id IN (?)', [productIds]);
  const map = {};
  for (const { product_id: productId, category_id: categoryId } of rows) (map[productId] ??= []).push(categoryId);
  return map;
}

export async function attributesOf(productId) {
  return query('SELECT name, value FROM product_attributes WHERE product_id = ? ORDER BY id', [productId]);
}

export async function related(productId, categoryIds, limit = 8) {
  if (!categoryIds.length) return [];
  const rows = await query(
    `SELECT p.* FROM products p
      WHERE p.is_active = 1 AND p.id <> ?
        AND EXISTS (SELECT 1 FROM product_categories pc WHERE pc.product_id = p.id AND pc.category_id IN (?))
      ORDER BY RAND() LIMIT ${limit}`,
    [productId, categoryIds],
  );
  return rows.map(row);
}

// The products in an order, locked until the order's transaction ends so stock can't be oversold.
export async function lockForOrder(connection, ids) {
  const [rows] = await connection.query('SELECT * FROM products WHERE id IN (?) FOR UPDATE', [ids]);
  return rows.map(row);
}

export async function changeStock(connection, id, delta) {
  await connection.query('UPDATE products SET stock = stock + ? WHERE id = ? AND stock IS NOT NULL', [delta, id]);
}

const FIELDS = ['name', 'slug', 'sku', 'short_description', 'description', 'price', 'regular_price', 'stock', 'images', 'is_active', 'is_featured'];
const values = data => FIELDS.map(field => (field === 'images' ? JSON.stringify(data.images ?? []) : data[field] ?? null));

async function setLinks(connection, productId, { categoryIds = [], attributes = [] }) {
  await connection.query('DELETE FROM product_categories WHERE product_id = ?', [productId]);
  await connection.query('DELETE FROM product_attributes WHERE product_id = ?', [productId]);
  if (categoryIds.length) {
    await connection.query('INSERT INTO product_categories (product_id, category_id) VALUES ?', [categoryIds.map(id => [productId, id])]);
  }
  if (attributes.length) {
    await connection.query('INSERT INTO product_attributes (product_id, name, value) VALUES ?', [attributes.map(a => [productId, a.name, a.value])]);
  }
}

// data: product columns plus categoryIds and attributes ([{ name, value }]).
export async function create(data) {
  const id = await transaction(async connection => {
    const [result] = await connection.query(`INSERT INTO products (${FIELDS.join(', ')}) VALUES (?)`, [values(data)]);
    await setLinks(connection, result.insertId, data);
    return result.insertId;
  });
  return findById(id);
}

export async function update(id, data) {
  await transaction(async connection => {
    await connection.query(`UPDATE products SET ${FIELDS.map(field => `${field} = ?`).join(', ')} WHERE id = ?`, [...values(data), id]);
    await setLinks(connection, id, data);
  });
  return findById(id);
}

// Upsert by slug, for the WordPress import.
export async function upsertBySlug(connection, data) {
  const [result] = await connection.query(
    `INSERT INTO products (${FIELDS.join(', ')}) VALUES (?) ON DUPLICATE KEY UPDATE ${FIELDS.map(f => `${f} = VALUES(${f})`).join(', ')}, id = LAST_INSERT_ID(id)`,
    [values(data)],
  );
  await setLinks(connection, result.insertId, data);
  return result.insertId;
}

export async function remove(id) {
  await query('DELETE FROM products WHERE id = ?', [id]);
}

export async function slugTaken(slug, exceptId = 0) {
  const [taken] = await query('SELECT id FROM products WHERE slug = ? AND id <> ?', [slug, exceptId]);
  return Boolean(taken);
}

export async function setPrices(connection, id, price, regularPrice) {
  await connection.query('UPDATE products SET price = ?, regular_price = ? WHERE id = ?', [price, regularPrice, id]);
}
