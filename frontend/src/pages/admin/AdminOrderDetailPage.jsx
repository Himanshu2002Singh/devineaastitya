import { useState } from 'react';
import { Link, useParams } from 'react-router';
import OrderItems from '../../components/order/OrderItems.jsx';
import PaymentBreakdown from '../../components/order/PaymentBreakdown.jsx';
import StatusBadge from '../../components/order/StatusBadge.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { api } from '../../lib/api.js';
import { CANCELLABLE, formatDateTime, formatPrice, ORDER_STATUS, STAFF_STATUSES } from '../../lib/format.js';

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  usePageTitle(`Order #${id}`);
  const { data, error, setData, reload } = useApi(`/admin/orders/${id}`);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(null);
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  const { order } = data;

  const run = action => async () => {
    setBusy(true);
    setFailure(null);
    try { setData({ order: (await action()).order }); } catch (e) { setFailure(e.message); } finally { setBusy(false); }
  };
  const setStatus = status => run(() => api.patch(`/admin/orders/${order.id}/status`, { status }));
  const d = order.delivery;

  return (
    <>
      <Link to="/admin/orders" className="text-sm text-gray-500 hover:text-brand">← Orders</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">Order #{order.id}</h1>
        <StatusBadge status={order.status} />
        <span className="text-sm text-gray-500">{formatDateTime(order.createdAt)}</span>
      </div>
      {failure && <ErrorMessage error={{ message: failure }} />}
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div className="card p-5"><OrderItems items={order.items} /></div>
          <div className="card p-5 text-sm">
            <h2 className="mb-2 font-semibold">Customer & delivery</h2>
            <p className="font-medium">{d.name} · <a href={`tel:${d.phone}`} className="text-accent">{d.phone}</a>{d.email ? ` · ${d.email}` : ''}</p>
            {order.customer && <p className="text-gray-500">Account: {order.customer.name} ({order.customer.email})</p>}
            <p className="mt-2">{d.line1}{d.line2 ? `, ${d.line2}` : ''}, {d.city}, {d.state} – {d.pincode}</p>
            {order.notes && <p className="mt-2 rounded bg-amber-50 p-2">Note: {order.notes}</p>}
          </div>
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <PaymentBreakdown order={order} />
            {order.razorpayPaymentId && <p className="mt-2 text-xs text-gray-400">Razorpay payment: {order.razorpayPaymentId}</p>}
            {order.status !== 'cancelled' && order.balanceDue > 0 && order.status !== 'pending_payment' && (
              <button type="button" disabled={busy} onClick={() => window.confirm(`Mark ${formatPrice(order.balanceDue)} as collected in cash?`) && run(() => api.post(`/admin/orders/${order.id}/collect`))()}
                className="btn-green mt-4 w-full">Mark {formatPrice(order.balanceDue)} collected</button>
            )}
          </div>
          {order.status !== 'cancelled' && (
            <div className="card p-5">
              <h2 className="mb-3 text-sm font-semibold">Update status</h2>
              <div className="flex flex-wrap gap-2">
                {STAFF_STATUSES.map(status => (
                  <button key={status} type="button" disabled={busy || status === order.status || order.status === 'pending_payment'} onClick={setStatus(status)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium disabled:opacity-40 ${status === order.status ? 'border-brand bg-brand text-white' : 'border-gray-300 hover:border-brand'}`}>
                    {ORDER_STATUS[status].label}
                  </button>
                ))}
              </div>
              {order.status === 'pending_payment' && <p className="mt-2 text-xs text-amber-700">Waiting for the customer’s online payment.</p>}
              {CANCELLABLE.includes(order.status) && (
                <button type="button" disabled={busy} onClick={() => window.confirm('Cancel this order? Stock goes back on sale.') && setStatus('cancelled')()} className="mt-4 text-sm font-semibold text-accent">
                  Cancel order
                </button>
              )}
              {order.advancePaidAt && <p className="mt-2 text-xs text-gray-500">Online money received: refund from the Razorpay Dashboard if you cancel.</p>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
