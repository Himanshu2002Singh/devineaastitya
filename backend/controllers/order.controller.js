// /api/orders — the signed-in customer's orders.
import * as Order from '../models/order.model.js';
import { cancelOrder, placeOrder } from '../services/order.service.js';
import { confirmPayment, startPayment } from '../services/payment.service.js';
import { HttpError } from '../utils/HttpError.js';
import { paymentInput, placeOrderInput } from '../validators/order.validator.js';
import { orderView } from '../views/order.view.js';

async function ownOrder(request) {
  const order = await Order.findById(Number(request.params.id) || 0);
  if (!order || order.user_id !== request.user.id) throw new HttpError(404, 'Order not found.');
  return order;
}

export async function place(request, response) {
  const order = await placeOrder(request.user, placeOrderInput(request.body));
  response.status(201).json({ order: orderView(order) });
}

export async function mine(request, response) {
  const orders = await Order.listForUser(request.user.id);
  response.json({ orders: orders.map(orderView) });
}

export async function one(request, response) {
  response.json({ order: orderView(await ownOrder(request)) });
}

// POST /api/orders/:id/pay — Razorpay Checkout options for the online part.
export async function pay(request, response) {
  response.json({ checkout: await startPayment(await ownOrder(request), request.user) });
}

// POST /api/orders/:id/pay/confirm — what Razorpay Checkout handed the browser after paying.
export async function confirm(request, response) {
  const order = await ownOrder(request);
  await confirmPayment(order, paymentInput(request.body));
  response.json({ order: orderView(await Order.findById(order.id)) });
}

export async function cancel(request, response) {
  const order = await ownOrder(request);
  if (order.advance_paid_at) throw new HttpError(409, 'This order is already paid. Contact us to cancel it and get a refund.');
  response.json({ order: orderView(await cancelOrder(order)) });
}
