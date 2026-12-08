import { useState } from 'react';
import { api } from '../../lib/api.js';
import { CANCELLABLE, ORDER_STATUS, STAFF_STATUSES } from '../../lib/format.js';
import StatusBadge from '../order/StatusBadge.jsx';

// Changes an order's status straight from a list. A cancelled order can't be reopened, so it just shows its badge;
// one still waiting for its online payment can only be cancelled.
export default function OrderStatusSelect({ order, onChanged }) {
  const [busy, setBusy] = useState(false);
  if (order.status === 'cancelled') return <StatusBadge status={order.status} />;
  const waiting = order.status === 'pending_payment';

  const change = async event => {
    const status = event.target.value;
    if (status === 'cancelled' && !window.confirm(`Cancel order #${order.id}? Stock goes back on sale.`)) {
      return;
    }
    setBusy(true);
    try {
      onChanged((await api.patch(`/admin/orders/${order.id}/status`, { status })).order);
    } catch (error) {
      window.alert(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <select value={order.status} onChange={change} disabled={busy} aria-label={`Status of order #${order.id}`}
      className={`rounded-full border-0 py-1 pr-7 pl-2.5 text-xs font-medium disabled:opacity-50 ${ORDER_STATUS[order.status].tone}`}>
      {waiting && <option value="pending_payment" disabled>{ORDER_STATUS.pending_payment.label}</option>}
      {STAFF_STATUSES.map(status => <option key={status} value={status} disabled={waiting}>{ORDER_STATUS[status].label}</option>)}
      {CANCELLABLE.includes(order.status) && <option value="cancelled">Cancel order</option>}
    </select>
  );
}
