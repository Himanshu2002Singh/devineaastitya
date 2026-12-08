import { query } from '../db/pool.js';

export async function findBySlug(slug) {
  const [page] = await query('SELECT * FROM pages WHERE slug = ?', [slug]);
  return page ?? null;
}

export async function findById(id) {
  const [page] = await query('SELECT * FROM pages WHERE id = ?', [id]);
  return page ?? null;
}

export async function list(kind) {
  return query(
    `SELECT id, slug, title, kind, excerpt, image, published_at FROM pages ${kind ? 'WHERE kind = ?' : ''} ORDER BY kind, published_at DESC`,
    kind ? [kind] : [],
  );
}

const FIELDS = ['slug', 'title', 'kind', 'excerpt', 'image', 'content'];

export async function create(data) {
  const result = await query(`INSERT INTO pages (${FIELDS.join(', ')}) VALUES (?)`, [FIELDS.map(f => data[f] ?? null)]);
  return findById(result.insertId);
}

export async function update(id, data) {
  await query(`UPDATE pages SET ${FIELDS.map(f => `${f} = ?`).join(', ')} WHERE id = ?`, [...FIELDS.map(f => data[f] ?? null), id]);
  return findById(id);
}

export async function upsertBySlug(data) {
  await query(
    `INSERT INTO pages (${FIELDS.join(', ')}, published_at) VALUES (?) ON DUPLICATE KEY UPDATE ${FIELDS.map(f => `${f} = VALUES(${f})`).join(', ')}`,
    [[...FIELDS.map(f => data[f] ?? null), data.published_at ?? new Date()]],
  );
}

export async function remove(id) {
  await query('DELETE FROM pages WHERE id = ?', [id]);
}
