import { query } from '../db/pool.js';

export async function create({ name, email, phone, subject, message }) {
  await query('INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)', [name, email, phone, subject, message]);
}

export async function list({ page = 1, perPage = 25 }) {
  const [{ total, unread }] = await query('SELECT COUNT(*) AS total, COALESCE(SUM(is_read = 0), 0) AS unread FROM contact_messages');
  const rows = await query(`SELECT * FROM contact_messages ORDER BY id DESC LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`);
  return { rows, total, unread: Number(unread) };
}

export async function markRead(id) {
  await query('UPDATE contact_messages SET is_read = 1 WHERE id = ?', [id]);
}

export async function remove(id) {
  await query('DELETE FROM contact_messages WHERE id = ?', [id]);
}
