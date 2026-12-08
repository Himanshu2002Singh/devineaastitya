import { query } from '../../db/pool.js';
import * as Order from '../../models/order.model.js';
import { toRupees } from '../../utils/money.js';
import { orderView } from '../../views/order.view.js';

// GET /api/admin/dashboard — headline numbers and the latest orders.
export async function dashboard(request, response) {
  const [stats, [{ products }], [{ customers }], [{ unread }], recent] = await Promise.all([
    Order.stats(),
    query('SELECT COUNT(*) AS products FROM products WHERE is_active = 1'),
    query('SELECT COUNT(*) AS customers FROM users WHERE is_admin = 0'),
    query('SELECT COUNT(*) AS unread FROM contact_messages WHERE is_read = 0'),
    Order.list({ page: 1, perPage: 8 }),
  ]);
  response.json({
    stats: {
      orders: Number(stats.orders ?? 0),
      activeOrders: Number(stats.active_orders ?? 0),
      toShip: Number(stats.to_ship ?? 0),
      today: Number(stats.today ?? 0),
      revenue: toRupees(stats.revenue),
      codDue: toRupees(stats.cod_due),
      products, customers, unreadMessages: unread,
    },
    recentOrders: recent.rows.map(orderView),
  });
}
