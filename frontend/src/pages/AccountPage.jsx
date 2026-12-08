import { LogOut } from 'lucide-react';
import { Link } from 'react-router';
import AuthForms from '../components/account/AuthForms.jsx';
import StatusBadge from '../components/order/StatusBadge.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDate, formatPrice } from '../lib/format.js';

function Orders() {
  const { data, error, loading } = useApi('/orders');
  if (loading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!data.orders.length) return <p className="text-sm text-gray-500">No orders yet. <Link to="/shop" className="text-accent underline">Start shopping</Link>.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead><tr className="border-b border-gray-200 text-left text-gray-500"><th className="py-2">Order</th><th>Date</th><th>Status</th><th>Total</th><th /></tr></thead>
        <tbody>
          {data.orders.map(order => (
            <tr key={order.id} className="border-b border-gray-100">
              <td className="py-3 font-medium">#{order.id}</td>
              <td>{formatDate(order.createdAt)}</td>
              <td><StatusBadge status={order.status} /></td>
              <td>{formatPrice(order.total)} <span className="text-xs text-gray-400">({order.items.length} item{order.items.length > 1 ? 's' : ''})</span></td>
              <td className="text-right"><Link to={`/my-account/orders/${order.id}`} className="font-semibold text-accent">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AccountPage() {
  const { user, loading, logout } = useAuth();
  usePageTitle('My account');
  if (loading) return <Spinner />;
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-center text-2xl font-semibold">My account</h1>
      {!user ? <AuthForms /> : (
        <div className="space-y-6">
          <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="font-semibold">Namaste, {user.name}</p>
              <p className="text-sm text-gray-500">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
            </div>
            <div className="flex gap-2">
              {user.isAdmin && <Link to="/admin" className="btn-green">Admin panel</Link>}
              <button type="button" onClick={logout} className="btn-outline"><LogOut size={14} />Log out</button>
            </div>
          </div>
          <section className="card p-5">
            <h2 className="mb-3 font-semibold">Orders</h2>
            <Orders />
          </section>
        </div>
      )}
    </div>
  );
}
