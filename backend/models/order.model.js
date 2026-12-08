import { query } from '../db/pool.js';

const parse = value => (typeof value === 'string' ? JSON.parse(value) : value);
const row = order => order && { ...order, delivery: parse(order.delivery) };

async function withItems(orders) {
  if (!orders.length) return orders;
  const items = await query('SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id', [orders.map(order => order.id)]);
  return orders.map(order => ({ ...order, items: items.filter(item => item.order_id === order.id) }));
}

export async function insert(connection, order, items) {
  const [result] = await connection.query(
    `INSERT INTO orders (user_id, status, payment_method, subtotal, shipping, total, advance_amount, delivery, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [order.userId, order.status, order.paymentMethod, order.subtotal, order.shipping, order.total, order.advanceAmount, JSON.stringify(order.delivery), order.notes],
  );
  await connection.query(
    'INSERT INTO order_items (order_id, product_id, name, slug, image, price, quantity) VALUES ?',
    [items.map(item => [result.insertId, item.productId, item.name, item.slug, item.image, item.price, item.quantity])],
  );
  return result.insertId;
}

export async function findById(id, connection = null) {
  const [order] = await query('SELECT * FROM orders WHERE id = ?', [id], connection);
  if (!order) return null;
  const [full] = await withItems([row(order)]);
  return full;
}

export async function findByRazorpayOrder(razorpayOrderId) {
  const [order] = await query('SELECT id FROM orders WHERE razorpay_order_id = ?', [razorpayOrderId]);
  return order ? findById(order.id) : null;
}

export async function listForUser(userId) {
  const orders = await query('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', [userId]);
  return withItems(orders.map(row));
}

// Orders for the admin panel, newest first. status/method narrow the list; search matches order number,
// customer name, email or phone.
export async function list({ status, method, search, page = 1, perPage = 20 }) {
  const parts = [];
  const params = [];
  if (status) { parts.push('o.status = ?'); params.push(status); }
  if (method) { parts.push('o.payment_method = ?'); params.push(method); }
  if (search) {
    parts.push('(o.id = ? OR u.name LIKE ? OR u.email LIKE ? OR JSON_UNQUOTE(JSON_EXTRACT(o.delivery, "$.phone")) LIKE ?)');
    params.push(Number(search) || 0, `%${search}%`, `%${search}%`, `%${search}%`);
  }
  const sql = parts.length ? `WHERE ${parts.join(' AND ')}` : '';
  const [{ total }] = await query(`SELECT COUNT(*) AS total FROM orders o JOIN users u ON u.id = o.user_id ${sql}`, params);
  const orders = await query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email FROM orders o JOIN users u ON u.id = o.user_id
     ${sql} ORDER BY o.id DESC LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`,
    params,
  );
  return { rows: await withItems(orders.map(row)), total };
}

export async function setRazorpayOrder(id, razorpayOrderId) {
  await query('UPDATE orders SET razorpay_order_id = ? WHERE id = ? AND razorpay_order_id IS NULL', [razorpayOrderId, id]);
  const [order] = await query('SELECT razorpay_order_id FROM orders WHERE id = ?', [id]);
  return order.razorpay_order_id;
}

// The online part (the whole total, or the partial advance) has arrived: the order is placed.
export async function markAdvancePaid(id, paymentId) {
  await query(
    `UPDATE orders SET amount_paid = advance_amount, razorpay_payment_id = ?, advance_paid_at = NOW(),
            status = IF(status = 'pending_payment', 'placed', status)
      WHERE id = ? AND advance_paid_at IS NULL`,
    [paymentId, id],
  );
}

// Cash collected at the door: whatever was left after the online part.
export async function markBalanceCollected(id) {
  await query('UPDATE orders SET amount_paid = total, balance_collected_at = NOW() WHERE id = ? AND balance_collected_at IS NULL', [id]);
}

export async function setStatus(id, status, connection = null) {
  await query('UPDATE orders SET status = ? WHERE id = ?', [status, id], connection);
}

export async function stats() {
  const [totals] = await query(
    `SELECT COUNT(*) AS orders,
            SUM(status NOT IN ('cancelled', 'pending_payment')) AS active_orders,
            SUM(status IN ('placed', 'confirmed')) AS to_ship,
            COALESCE(SUM(CASE WHEN status NOT IN ('cancelled', 'pending_payment') THEN total END), 0) AS revenue,
            COALESCE(SUM(CASE WHEN status NOT IN ('cancelled', 'pending_payment') THEN total - amount_paid END), 0) AS cod_due,
            SUM(DATE(created_at) = UTC_DATE() AND status <> 'pending_payment') AS today
       FROM orders`,
  );
  return totals;
}
