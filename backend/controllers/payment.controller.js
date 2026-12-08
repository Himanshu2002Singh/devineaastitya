// /api/payments — Razorpay's calls to the store.
import { handleWebhook } from '../services/payment.service.js';

// POST /api/payments/razorpay/webhook — signed by Razorpay; app.js keeps the raw body the signature covers.
export async function razorpayWebhook(request, response) {
  await handleWebhook(request.rawBody, request.get('X-Razorpay-Signature'), request.body);
  response.json({ ok: true });
}
