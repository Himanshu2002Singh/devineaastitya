import { query } from '../db/pool.js';

const parseList = value => (value == null ? [] : typeof value === 'string' ? JSON.parse(value) : value);
const row = category => category && { ...category, dos: parseList(category.dos), donts: parseList(category.donts) };

// Every category with how many active products sit directly in it. There are ~160, so callers work on the whole set.
export async function all() {
  const rows = await query(
    `SELECT c.*, (SELECT COUNT(*) FROM product_categories pc JOIN products p ON p.id = pc.product_id
                   WHERE pc.category_id = c.id AND p.is_active = 1) AS product_count
       FROM categories c ORDER BY c.sort_order, c.name`,
  );
  return rows.map(row);
}

export async function findById(id) {
  const [category] = await query('SELECT * FROM categories WHERE id = ?', [id]);
  return row(category) ?? null;
}

const FIELDS = ['parent_id', 'name', 'slug', 'description', 'image', 'dos', 'donts', 'sort_order'];
const values = data => FIELDS.map(field => (['dos', 'donts'].includes(field) ? JSON.stringify(data[field] ?? []) : data[field] ?? null));

export async function create(data) {
  const result = await query(`INSERT INTO categories (${FIELDS.join(', ')}) VALUES (${FIELDS.map(() => '?').join(', ')})`, values(data));
  return findById(result.insertId);
}

export async function update(id, data) {
  await query(`UPDATE categories SET ${FIELDS.map(field => `${field} = ?`).join(', ')} WHERE id = ?`, [...values(data), id]);
  return findById(id);
}

export async function remove(id) {
  await query('DELETE FROM categories WHERE id = ?', [id]);
}

export async function slugTaken(slug, exceptId = 0) {
  const [taken] = await query('SELECT id FROM categories WHERE slug = ? AND id <> ?', [slug, exceptId]);
  return Boolean(taken);
}
