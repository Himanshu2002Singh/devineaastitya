import { Link, useNavigate } from 'react-router';
import { formatDateTime, formatPrice, PAYMENT_LABEL } from '../../lib/format.js';
import OrderStatusSelect from './OrderStatusSelect.jsx';

// Clicking anywhere on a row opens the order, except the status dropdown, which changes it in place.
// onChanged runs after a status is changed from the list, so the page can reload it.
export default function OrdersTable({ orders, onChanged }) {
  const navigate = useNavigate();
  if (!orders.length) return <p className="p-6 text-center text-sm text-gray-500">No orders yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead><tr className="border-b border-gray-200 text-left text-gray-500"><th className="p-3">Order</th><th>Customer</th><th>Date</th><th>Status</th><th>Payment</th><th className="pr-3 text-right">Total</th></tr></thead>
        <tbody>
          {orders.map(order => (
            <tr key={order.id} onClick={() => navigate(`/admin/orders/${order.id}`)} className="cursor-pointer border-b border-gray-100 hover:bg-gray-50">
              <td className="p-3"><Link to={`/admin/orders/${order.id}`} className="font-semibold text-accent">#{order.id}</Link></td>
              <td>{order.delivery.name}<span className="block text-xs text-gray-400">{order.delivery.phone}</span></td>
              <td className="whitespace-nowrap">{formatDateTime(order.createdAt)}</td>
              <td onClick={event => event.stopPropagation()}><OrderStatusSelect order={order} onChanged={onChanged} /></td>
              <td className="text-xs">{PAYMENT_LABEL[order.paymentMethod]}{order.status !== 'cancelled' && order.balanceDue > 0 && <span className="block text-amber-700">Due {formatPrice(order.balanceDue)}</span>}</td>
              <td className="pr-3 text-right font-semibold">{formatPrice(order.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
