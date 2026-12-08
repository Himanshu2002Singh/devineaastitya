import { query } from '../db/pool.js';

const COLUMNS = 'id, name, email, phone, password_hash, is_admin, session_version, created_at';

export async function findById(id) {
  const [user] = await query(`SELECT ${COLUMNS} FROM users WHERE id = ?`, [id]);
  return user ?? null;
}

export async function findByEmail(email) {
  const [user] = await query(`SELECT ${COLUMNS} FROM users WHERE email = ?`, [email]);
  return user ?? null;
}

export async function create({ name, email, phone = null, passwordHash, isAdmin = false }) {
  const result = await query(
    'INSERT INTO users (name, email, phone, password_hash, is_admin) VALUES (?, ?, ?, ?, ?)',
    [name, email, phone, passwordHash, isAdmin ? 1 : 0],
  );
  return findById(result.insertId);
}

export async function setAdmin(id, isAdmin) {
  await query('UPDATE users SET is_admin = ? WHERE id = ?', [isAdmin ? 1 : 0, id]);
}

// Customers for the admin panel, newest first, with how many orders each has placed.
export async function list({ search = '', page = 1, perPage = 25 }) {
  const where = search ? 'WHERE u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?' : '';
  const params = search ? Array(3).fill(`%${search}%`) : [];
  const [{ total }] = await query(`SELECT COUNT(*) AS total FROM users u ${where}`, params);
  const rows = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.is_admin, u.created_at,
            (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count
       FROM users u ${where} ORDER BY u.id DESC LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`,
    params,
  );
  return { rows, total };
}
