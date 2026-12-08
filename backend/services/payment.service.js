// Collecting the online part of an order through Razorpay (utils/razorpay.js): the whole total for "online", the
// advance for "partial". The order waits in pending_payment and is placed once Razorpay has the money — when the
// customer's browser reports the payment, or when Razorpay's webhook does, whichever comes first.
import * as Order from '../models/order.model.js';
import { HttpError } from '../utils/HttpError.js';
import { capturedPayment, checkoutSignatureValid, createRazorpayOrder, razorpayKeyId, razorpayReady, webhookSignatureValid } from '../utils/razorpay.js';

const notReady = () => new HttpError(503, 'Online payment isn’t available right now. Choose cash on delivery instead.');

// What Razorpay Checkout needs in the browser. The Razorpay order is made once and kept, so retrying pays the same one.
export async function startPayment(order, user) {
  if (!razorpayReady()) throw notReady();
  if (order.advance_amount <= 0) throw new HttpError(409, 'This order is cash on delivery: nothing to pay online.');
  if (order.advance_paid_at) throw new HttpError(409, 'This order is already paid.');
  if (order.status === 'cancelled') throw new HttpError(409, 'This order was cancelled.');
  let razorpayOrderId = order.razorpay_order_id;
  if (!razorpayOrderId) {
    let created;
    try {
      created = await createRazorpayOrder(order.advance_amount, String(order.id));
    } catch (error) {
      console.error(error);
      throw new HttpError(502, 'We couldn’t start the online payment. Try again in a moment, or choose cash on delivery.');
    }
    razorpayOrderId = await Order.setRazorpayOrder(order.id, created.id);
  }
  return {
    keyId: razorpayKeyId(),
    orderId: razorpayOrderId,
    amount: order.advance_amount,
    currency: 'INR',
    description: order.payment_method === 'partial' ? `Advance for order #${order.id}` : `Order #${order.id}`,
    prefill: { name: order.delivery.name, email: user.email, contact: order.delivery.phone },
  };
}

// Marks the advance paid by `payment` if it is for this order, of the right amount, and captured.
async function recordPayment(order, payment) {
  if (payment.order_id !== order.razorpay_order_id || payment.amount !== order.advance_amount || payment.status !== 'captured') {
    console.error(`Razorpay payment ${payment.id} (${payment.status}, ${payment.amount} paise, ${payment.order_id}) doesn’t pay order ${order.id}.`);
    return false;
  }
  await Order.markAdvancePaid(order.id, payment.id);
  return true;
}

export async function confirmPayment(order, { paymentId, signature }) {
  if (!razorpayReady()) throw notReady();
  if (!order.razorpay_order_id || !checkoutSignatureValid(order.razorpay_order_id, paymentId, signature)) {
    throw new HttpError(400, 'This payment couldn’t be verified. If money left your account, contact us with your order number.');
  }
  if (order.advance_paid_at) return; // the webhook got here first
  let payment;
  try {
    payment = await capturedPayment(paymentId);
  } catch (error) {
    console.error(error);
    throw new HttpError(502, 'We couldn’t confirm your payment with Razorpay. Refresh in a minute: if it went through, the order will show as paid.');
  }
  if (!(await recordPayment(order, payment))) throw new HttpError(409, 'This payment doesn’t match the order. Contact us with your order number.');
}

export async function handleWebhook(rawBody, signature, event) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) throw new HttpError(503, 'Razorpay webhooks aren’t set up on this server.');
  if (!webhookSignatureValid(rawBody, signature)) throw new HttpError(400, 'The webhook signature doesn’t match.');
  if (event?.event !== 'payment.captured') return;
  const payment = event.payload?.payment?.entity;
  const order = payment?.order_id ? await Order.findByRazorpayOrder(payment.order_id) : null;
  if (order && !order.advance_paid_at) await recordPayment(order, payment);
}
