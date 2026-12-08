// Placing and cancelling orders. Prices always come from the database, never from the browser.
import { transaction } from '../db/pool.js';
import * as Order from '../models/order.model.js';
import * as Product from '../models/product.model.js';
import { HttpError } from '../utils/HttpError.js';
import { razorpayReady } from '../utils/razorpay.js';
import { advanceFor, SHIPPING_FEE } from './pricing.service.js';

// input is already validated (validators/order.validator.js).
export async function placeOrder(user, { items, delivery, paymentMethod, notes }) {
  if (paymentMethod !== 'cod' && !razorpayReady()) throw new HttpError(503, 'Online payment isn’t available right now. Choose cash on delivery instead.');
  const orderId = await transaction(async connection => {
    const products = await Product.lockForOrder(connection, items.map(item => item.productId));
    const byId = new Map(products.map(product => [product.id, product]));
    const lines = items.map(({ productId, quantity }) => {
      const product = byId.get(productId);
      if (!product || !product.is_active) throw new HttpError(409, 'An item in your cart is no longer available. Remove it and try again.');
      // Imported products can have no price yet (₹0); they must not be sold for free.
      if (!product.price) throw new HttpError(409, `“${product.name}” has no price yet, so it can’t be ordered. Remove it and try again.`);
      if (product.stock != null && product.stock < quantity) {
        throw new HttpError(409, product.stock > 0 ? `Only ${product.stock} left of ${product.name}.` : `${product.name} is out of stock.`);
      }
      return { productId, quantity, name: product.name, slug: product.slug, image: product.images[0] ?? null, price: product.price };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const total = subtotal + SHIPPING_FEE;
    const advanceAmount = advanceFor(paymentMethod, total);
    const id = await Order.insert(connection, {
      userId: user.id,
      status: advanceAmount > 0 ? 'pending_payment' : 'placed',
      paymentMethod, subtotal, shipping: SHIPPING_FEE, total, advanceAmount, delivery, notes,
    }, lines);
    for (const line of lines) await Product.changeStock(connection, line.productId, -line.quantity);
    return id;
  });
  return Order.findById(orderId);
}

// Customers may cancel until the order is confirmed; staff until it ships. Stock goes back on the shelf.
export async function cancelOrder(order, { byStaff = false } = {}) {
  const cancellable = byStaff ? ['pending_payment', 'placed', 'confirmed'] : ['pending_payment', 'placed'];
  if (!cancellable.includes(order.status)) throw new HttpError(409, `An order that is ${order.status.replace('_', ' ')} can’t be cancelled here.`);
  await transaction(async connection => {
    await Order.setStatus(order.id, 'cancelled', connection);
    for (const item of order.items) if (item.product_id) await Product.changeStock(connection, item.product_id, item.quantity);
  });
  return Order.findById(order.id);
}
