import * as Order from '../../models/order.model.js';
import { cancelOrder } from '../../services/order.service.js';
import { HttpError } from '../../utils/HttpError.js';
import { ORDER_STATUSES, statusInput } from '../../validators/admin.validator.js';
import { page as pageNumber } from '../../validators/fields.js';
import { orderView } from '../../views/order.view.js';

export async function list(request, response) {
  const { status, method, q } = request.query;
  const page = pageNumber(request.query.page);
  const { rows, total } = await Order.list({
    status: ORDER_STATUSES.includes(status) ? status : null,
    method: ['cod', 'online', 'partial'].includes(method) ? method : null,
    search: q ? String(q).slice(0, 100) : null,
    page,
  });
  response.json({ orders: rows.map(orderView), total, page, perPage: 20 });
}

async function load(request) {
  const order = await Order.findById(Number(request.params.id) || 0);
  if (!order) throw new HttpError(404, 'Order not found.');
  return order;
}

export async function one(request, response) {
  response.json({ order: orderView(await load(request)) });
}

// PATCH /api/admin/orders/:id/status — moves an order along. Cancelling puts the stock back.
export async function setStatus(request, response) {
  const order = await load(request);
  const status = statusInput(request.body);
  if (status === 'cancelled') return response.json({ order: orderView(await cancelOrder(order, { byStaff: true })) });
  if (order.status === 'cancelled') throw new HttpError(409, 'A cancelled order can’t be reopened. Ask the customer to order again.');
  if (order.status === 'pending_payment' && order.advance_amount > 0 && !order.advance_paid_at && status !== 'pending_payment') {
    throw new HttpError(409, 'The online payment for this order hasn’t arrived yet.');
  }
  await Order.setStatus(order.id, status);
  response.json({ order: orderView(await Order.findById(order.id)) });
}

// POST /api/admin/orders/:id/collect — the courier handed over the cash-on-delivery balance.
export async function collectBalance(request, response) {
  const order = await load(request);
  if (order.status === 'cancelled') throw new HttpError(409, 'This order was cancelled.');
  if (order.amount_paid >= order.total) throw new HttpError(409, 'Nothing is left to collect on this order.');
  await Order.markBalanceCollected(order.id);
  response.json({ order: orderView(await Order.findById(order.id)) });
}
