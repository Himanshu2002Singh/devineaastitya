import { HttpError } from '../utils/HttpError.js';
import { PAYMENT_METHODS } from '../services/pricing.service.js';
import { email, integer, phone, text } from './fields.js';

const STATES = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
  'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];
export { STATES };

export function placeOrderInput(body) {
  if (!Array.isArray(body.items) || !body.items.length) throw new HttpError(400, 'Your cart is empty.');
  if (body.items.length > 50) throw new HttpError(400, 'An order can have at most 50 different items.');
  const quantities = new Map();
  for (const item of body.items) {
    const productId = integer(item?.productId, 'Product', { min: 1 });
    quantities.set(productId, (quantities.get(productId) ?? 0) + integer(item?.quantity, 'Quantity', { min: 1, max: 20 }));
  }
  const d = body.delivery ?? {};
  const state = text(d.state, 'State', { max: 60 });
  if (!STATES.includes(state)) throw new HttpError(400, 'Choose your state from the list.');
  const pincode = text(d.pincode, 'PIN code', { max: 6 });
  if (!/^[1-9]\d{5}$/.test(pincode)) throw new HttpError(400, 'Enter a valid 6-digit PIN code.');
  if (!PAYMENT_METHODS.includes(body.paymentMethod)) throw new HttpError(400, 'Choose how you want to pay.');
  return {
    items: [...quantities].map(([productId, quantity]) => ({ productId, quantity })),
    delivery: {
      name: text(d.name, 'Full name', { max: 120 }),
      phone: phone(d.phone),
      email: d.email ? email(d.email) : null,
      line1: text(d.line1, 'Address', { max: 200 }),
      line2: text(d.line2, 'Address line 2', { max: 200, required: false }),
      city: text(d.city, 'City', { max: 80 }),
      state,
      pincode,
    },
    paymentMethod: body.paymentMethod,
    notes: text(body.notes, 'Order notes', { max: 500, required: false }),
  };
}

export const paymentInput = body => ({
  paymentId: text(body.paymentId, 'Payment', { max: 64 }),
  signature: text(body.signature, 'Signature', { max: 128 }),
});
