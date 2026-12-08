import { CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router';
import OrderItems from '../components/order/OrderItems.jsx';
import PaymentBreakdown from '../components/order/PaymentBreakdown.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function OrderReceivedPage() {
  const { id } = useParams();
  const { data, error } = useApi(`/orders/${id}`);
  usePageTitle('Order received');
  if (error) return <div className="mx-auto max-w-3xl px-4"><ErrorMessage error={error} /></div>;
  if (!data) return <Spinner />;
  const { order } = data;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="text-center">
        <CheckCircle2 size={48} className="mx-auto text-brand" />
        <h1 className="mt-3 text-2xl font-semibold">Thank you. Your order has been received.</h1>
        <p className="mt-1 text-sm text-gray-500">Order #{order.id} · we’ll call you on {order.delivery.phone} to confirm.</p>
      </div>
      <div className="card mt-8 p-5"><OrderItems items={order.items} /></div>
      <div className="card mt-4 p-5"><PaymentBreakdown order={order} /></div>
      <div className="mt-6 flex justify-center gap-3">
        <Link to={`/my-account/orders/${order.id}`} className="btn-green">View order</Link>
        <Link to="/shop" className="btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}
