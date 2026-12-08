import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import OrderItems from '../components/order/OrderItems.jsx';
import PaymentBreakdown from '../components/order/PaymentBreakdown.jsx';
import StatusBadge from '../components/order/StatusBadge.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { api } from '../lib/api.js';
import { formatDateTime, formatPrice } from '../lib/format.js';
import { payOrder } from '../lib/payOrder.js';

export default function OrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { data, error, loading, setData } = useApi(`/orders/${id}`);
  const [notice, setNotice] = useState(location.state?.notice ?? null);
  const [busy, setBusy] = useState(false);
  usePageTitle(`Order #${id}`);

  if (error) return <div className="mx-auto max-w-3xl px-4"><ErrorMessage error={error} /></div>;
  if (loading || !data) return <Spinner />;
  const { order } = data;
  const unpaid = order.status === 'pending_payment' && order.advanceAmount > 0 && !order.advancePaidAt;

  const run = action => async () => {
    setBusy(true);
    setNotice(null);
    try {
      setData({ order: await action() });
    } catch (failure) {
      setNotice(failure.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/my-account" className="text-sm text-gray-500 hover:text-brand">← My account</Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">Order #{order.id}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="text-sm text-gray-500">Placed {formatDateTime(order.createdAt)}</p>
      {notice && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800" role="status">{notice}</p>}
      {unpaid && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm">
          <span>Pay {formatPrice(order.advanceAmount)} online to place this order.</span>
          <button type="button" className="btn-primary" disabled={busy} onClick={run(() => payOrder(order.id))}>{busy ? 'Opening…' : 'Pay now'}</button>
        </div>
      )}
      <div className="card mt-6 p-5"><OrderItems items={order.items} /></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="card p-5"><PaymentBreakdown order={order} /></div>
        <div className="card p-5 text-sm">
          <h2 className="mb-2 font-semibold">Delivery address</h2>
          <p>{order.delivery.name}</p>
          <p>{order.delivery.line1}{order.delivery.line2 ? `, ${order.delivery.line2}` : ''}</p>
          <p>{order.delivery.city}, {order.delivery.state} – {order.delivery.pincode}</p>
          <p className="mt-1 text-gray-500">{order.delivery.phone}</p>
          {order.notes && <p className="mt-3 text-gray-500">Note: {order.notes}</p>}
        </div>
      </div>
      {['pending_payment', 'placed'].includes(order.status) && !order.advancePaidAt && (
        <button type="button" disabled={busy} className="mt-6 text-sm font-semibold text-accent"
          onClick={() => window.confirm('Cancel this order?') && run(async () => (await api.post(`/orders/${order.id}/cancel`)).order)()}>
          Cancel order
        </button>
      )}
    </div>
  );
}
