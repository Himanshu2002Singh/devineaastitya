// What each payment option collects online before the order is placed. All amounts in paise.
//   cod     — nothing online; the whole total in cash on delivery.
//   online  — the whole total online.
//   partial — PARTIAL_ADVANCE_PERCENT of the total online (rounded up to a whole rupee), the rest in cash on delivery.
export const PAYMENT_METHODS = ['cod', 'online', 'partial'];
export const PARTIAL_ADVANCE_PERCENT = 30;
export const SHIPPING_FEE = 0; // the store ships free

export function advanceFor(method, total) {
  if (method === 'online') return total;
  if (method === 'partial') return Math.min(total, Math.ceil((total * PARTIAL_ADVANCE_PERCENT) / 100 / 100) * 100);
  return 0;
}
