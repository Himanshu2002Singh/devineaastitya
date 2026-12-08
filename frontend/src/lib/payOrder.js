import { api } from './api.js';
import { payWithRazorpay } from './razorpay.js';

// Collects the online part of an order (full total or partial advance) and has the server confirm it.
export async function payOrder(orderId) {
  const { checkout } = await api.post(`/orders/${orderId}/pay`);
  const result = await payWithRazorpay(checkout);
  const { order } = await api.post(`/orders/${orderId}/pay/confirm`, result);
  return order;
}

// The online part shown before the order exists; the server computes the same amount (services/pricing.service.js).
export const advanceFor = (method, total, percent) => {
  if (method === 'online') return total;
  if (method === 'partial') return Math.min(total, Math.ceil((total * percent) / 100));
  return 0;
};
