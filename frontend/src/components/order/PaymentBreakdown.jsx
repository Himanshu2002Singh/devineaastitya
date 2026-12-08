import { formatDateTime, formatPrice, PAYMENT_LABEL } from '../../lib/format.js';

// Totals plus what was (or is to be) paid online and what is left to collect in cash.
export default function PaymentBreakdown({ order }) {
  const row = (label, value, strong = false) => (
    <div className={`flex justify-between py-1 ${strong ? 'font-semibold text-ink' : 'text-gray-600'}`}><span>{label}</span><span>{value}</span></div>
  );
  return (
    <div className="text-sm">
      {row('Subtotal', formatPrice(order.subtotal))}
      {row('Shipping', order.shipping ? formatPrice(order.shipping) : 'Free')}
      {row('Total', formatPrice(order.total), true)}
      <div className="mt-3 border-t border-gray-100 pt-3">
        {row('Payment', PAYMENT_LABEL[order.paymentMethod])}
        {order.advanceAmount > 0 && row(
          order.paymentMethod === 'partial' ? 'Advance (online)' : 'Online payment',
          `${formatPrice(order.advanceAmount)} · ${order.advancePaidAt ? `paid ${formatDateTime(order.advancePaidAt)}` : 'not paid yet'}`,
        )}
        {order.total - order.advanceAmount > 0 && row(
          'Cash on delivery',
          `${formatPrice(order.total - order.advanceAmount)}${order.balanceCollectedAt ? ' · collected' : ''}`,
        )}
        {row('Paid so far', formatPrice(order.amountPaid))}
        {order.status !== 'cancelled' && order.balanceDue > 0 && row('Balance due', formatPrice(order.balanceDue), true)}
      </div>
    </div>
  );
}
