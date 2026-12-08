import { toRupees } from '../utils/money.js';

export const orderView = order => ({
  id: order.id,
  status: order.status,
  paymentMethod: order.payment_method,
  subtotal: toRupees(order.subtotal),
  shipping: toRupees(order.shipping),
  total: toRupees(order.total),
  advanceAmount: toRupees(order.advance_amount),
  amountPaid: toRupees(order.amount_paid),
  balanceDue: toRupees(order.total - order.amount_paid),
  advancePaidAt: order.advance_paid_at,
  balanceCollectedAt: order.balance_collected_at,
  razorpayPaymentId: order.razorpay_payment_id,
  delivery: order.delivery,
  notes: order.notes,
  createdAt: order.created_at,
  customer: order.customer_name ? { name: order.customer_name, email: order.customer_email } : undefined,
  items: (order.items ?? []).map(item => ({
    productId: item.product_id,
    name: item.name,
    slug: item.slug,
    image: item.image,
    price: toRupees(item.price),
    quantity: item.quantity,
  })),
});
