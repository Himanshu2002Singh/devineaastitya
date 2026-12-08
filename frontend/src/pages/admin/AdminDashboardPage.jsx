import { IndianRupee, Mail, Package, ShoppingBag, Truck, Users } from 'lucide-react';
import { Link } from 'react-router';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatCard from '../../components/admin/StatCard.jsx';
import OrdersTable from '../../components/admin/OrdersTable.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { formatPrice } from '../../lib/format.js';

export default function AdminDashboardPage() {
  usePageTitle('Admin');
  const { data, error, reload } = useApi('/admin/dashboard');
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  const { stats } = data;
  return (
    <>
      <PageHeader title="Dashboard" subtitle="How the store is doing" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Revenue (placed orders)" value={formatPrice(stats.revenue)} icon={IndianRupee} note={`${formatPrice(stats.codDue)} still to collect on delivery`} />
        <StatCard label="Orders" value={stats.activeOrders} icon={ShoppingBag} note={`${stats.today} today`} />
        <StatCard label="To ship" value={stats.toShip} icon={Truck} note="Placed or confirmed" />
        <StatCard label="Products on sale" value={stats.products} icon={Package} />
        <StatCard label="Customers" value={stats.customers} icon={Users} />
        <StatCard label="Unread messages" value={stats.unreadMessages} icon={Mail} />
      </div>
      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-semibold">Latest orders</h2>
        <Link to="/admin/orders" className="text-sm font-semibold text-accent">All orders →</Link>
      </div>
      <div className="card mt-3"><OrdersTable orders={data.recentOrders} onChanged={reload} /></div>
    </>
  );
}
