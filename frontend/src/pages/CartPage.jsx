import { Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import EmptyState from '../components/ui/EmptyState.jsx';
import QuantityStepper from '../components/ui/QuantityStepper.jsx';
import { useCart } from '../context/CartContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatPrice, productUrl } from '../lib/format.js';

export default function CartPage() {
  const { items, subtotal, update, remove } = useCart();
  usePageTitle('Cart');
  if (!items.length) return <EmptyState title="Your cart is empty" text="Explore Rudraksha, Gems and Crystals to begin." action="Go to shop" to="/shop" />;
  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_340px]">
      <section>
        <h1 className="mb-4 text-2xl font-semibold">Cart</h1>
        <ul className="card divide-y divide-gray-100">
          {items.map(item => (
            <li key={item.productId} className="flex flex-wrap items-center gap-4 p-4">
              {item.image ? <img src={item.image} alt="" className="h-20 w-20 rounded-lg object-cover" /> : <div className="h-20 w-20 rounded-lg bg-gray-100" />}
              <div className="min-w-0 flex-1">
                <Link to={productUrl(item.slug)} className="line-clamp-2 font-medium hover:text-accent">{item.name}</Link>
                <p className="text-sm text-gray-500">{formatPrice(item.price)}</p>
              </div>
              <QuantityStepper value={item.quantity} onChange={q => update(item.productId, q)} />
              <p className="w-28 text-right font-semibold">{formatPrice(item.price * item.quantity)}</p>
              <button type="button" onClick={() => remove(item.productId)} className="text-gray-400 hover:text-accent" aria-label={`Remove ${item.name}`}><Trash2 size={18} /></button>
            </li>
          ))}
        </ul>
      </section>
      <aside className="card h-fit p-5">
        <h2 className="font-semibold">Cart totals</h2>
        <div className="mt-4 flex justify-between text-sm"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="mt-2 flex justify-between text-sm"><span>Shipping</span><span className="text-brand">Free</span></div>
        <div className="mt-3 flex justify-between border-t border-gray-100 pt-3 font-semibold"><span>Total</span><span>{formatPrice(subtotal)}</span></div>
        <Link to="/checkout" className="btn-primary mt-5 w-full py-2.5">Proceed to checkout</Link>
        <p className="mt-3 text-center text-xs text-gray-500">Final prices are confirmed at checkout.</p>
      </aside>
    </div>
  );
}
