// /api/store — settings the storefront needs before checkout.
import { PARTIAL_ADVANCE_PERCENT, SHIPPING_FEE } from '../services/pricing.service.js';
import { razorpayReady } from '../utils/razorpay.js';
import { STATES } from '../validators/order.validator.js';

export function config(request, response) {
  response.json({
    paymentMethods: razorpayReady() ? ['online', 'partial', 'cod'] : ['cod'],
    partialAdvancePercent: PARTIAL_ADVANCE_PERCENT,
    shippingFee: SHIPPING_FEE / 100,
    states: STATES,
  });
}
