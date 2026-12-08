import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import AuthForms from '../components/account/AuthForms.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Field from '../components/ui/Field.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { api } from '../lib/api.js';
import { formatPrice } from '../lib/format.js';
import { advanceFor, payOrder } from '../lib/payOrder.js';

const METHOD_TEXT = {
  online: { title: 'Pay full amount online', note: 'UPI, cards, net banking or wallets via Razorpay.' },
  partial: { title: 'Partial payment', note: percent => `Pay ${percent}% online now, the rest in cash on delivery.` },
  cod: { title: 'Cash on delivery', note: 'Pay the full amount when your order arrives.' },
};

export default function CheckoutPage() {
  usePageTitle('Checkout');
  const { user, loading: authLoading } = useAuth();
  const { items, subtotal, clear } = useCart();
  const config = useApi('/store/config');
  const navigate = useNavigate();
  const [method, setMethod] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!items.length) return <EmptyState title="Your cart is empty" action="Go to shop" to="/shop" />;
  if (authLoading || config.loading) return <Spinner />;
  if (!user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <p className="mt-1 mb-6 text-sm text-gray-500">Log in or create an account to place your order and track it later.</p>
        <AuthForms />
      </div>
    );
  }

  const methods = config.data?.paymentMethods ?? ['cod'];
  const percent = config.data?.partialAdvancePercent ?? 30;
  const chosen = methods.includes(method) ? method : methods[0];
  const advance = advanceFor(chosen, subtotal, percent);

  const submit = async event => {
    event.preventDefault();
    const delivery = Object.fromEntries(new FormData(event.currentTarget));
    const notes = delivery.notes;
    delete delivery.notes;
    setBusy(true);
    setError(null);
    let order;
    try {
      ({ order } = await api.post('/orders', { items: items.map(({ productId, quantity }) => ({ productId, quantity })), delivery, paymentMethod: chosen, notes }));
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
      return;
    }
    clear();
    if (order.advanceAmount > 0) {
      try {
        await payOrder(order.id);
      } catch (failure) {
        navigate(`/my-account/orders/${order.id}`, { state: { notice: failure.message } });
        return;
      }
    }
    navigate(`/order-received/${order.id}`);
  };

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_380px]">
      <section>
        <h1 className="mb-4 text-2xl font-semibold">Billing & shipping details</h1>
        <div className="card grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Full name" name="name" defaultValue={user.name} autoComplete="name" required className="sm:col-span-2" />
          <Field label="Mobile number" name="phone" type="tel" defaultValue={user.phone ?? ''} autoComplete="tel" required />
          <Field label="Email" name="email" type="email" defaultValue={user.email} autoComplete="email" />
          <Field label="House no., street" name="line1" autoComplete="address-line1" required className="sm:col-span-2" />
          <Field label="Area, landmark (optional)" name="line2" autoComplete="address-line2" className="sm:col-span-2" />
          <Field label="Town / City" name="city" autoComplete="address-level2" required />
          <Field label="State" name="state" as="select" autoComplete="address-level1" required defaultValue="">
            <option value="" disabled>Select a state</option>
            {(config.data?.states ?? []).map(state => <option key={state}>{state}</option>)}
          </Field>
          <Field label="PIN code" name="pincode" inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} autoComplete="postal-code" required />
          <Field label="Order notes (optional)" name="notes" as="textarea" rows={3} className="sm:col-span-2" placeholder="Notes about your order, e.g. special notes for delivery." />
        </div>
      </section>

      <aside className="card h-fit p-5">
        <h2 className="font-semibold">Your order</h2>
        <ul className="mt-3 divide-y divide-gray-100 text-sm">
          {items.map(item => (
            <li key={item.productId} className="flex justify-between gap-3 py-2">
              <span className="line-clamp-2">{item.name} × {item.quantity}</span>
              <span className="shrink-0">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-gray-100 pt-3 text-sm"><span>Shipping</span><span className="text-brand">Free</span></div>
        <div className="mt-2 flex justify-between font-semibold"><span>Total</span><span>{formatPrice(subtotal)}</span></div>

        <fieldset className="mt-5 space-y-2">
          <legend className="mb-2 text-sm font-semibold">Payment</legend>
          {methods.map(value => (
            <label key={value} className={`flex cursor-pointer gap-3 rounded-lg border p-3 text-sm ${chosen === value ? 'border-brand bg-brand-light/50' : 'border-gray-200'}`}>
              <input type="radio" name="paymentMethod" value={value} checked={chosen === value} onChange={() => setMethod(value)} className="mt-1 accent-brand" />
              <span>
                <span className="block font-medium">{METHOD_TEXT[value].title}</span>
                <span className="text-xs text-gray-500">{typeof METHOD_TEXT[value].note === 'function' ? METHOD_TEXT[value].note(percent) : METHOD_TEXT[value].note}</span>
              </span>
            </label>
          ))}
          {methods.length === 1 && <p className="text-xs text-gray-500">Online payment is not available right now.</p>}
        </fieldset>

        {chosen !== 'cod' && (
          <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm">
            <div className="flex justify-between"><span>Pay now (online)</span><span className="font-semibold">{formatPrice(advance)}</span></div>
            {subtotal - advance > 0 && <div className="mt-1 flex justify-between"><span>Pay on delivery (cash)</span><span className="font-semibold">{formatPrice(subtotal - advance)}</span></div>}
          </div>
        )}

        {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
        <button type="submit" className="btn-primary mt-5 w-full py-3" disabled={busy}>
          {busy ? 'Placing order…' : chosen === 'cod' ? 'Place order' : `Pay ${formatPrice(advance)} & place order`}
        </button>
        <p className="mt-3 text-center text-xs text-gray-500">By placing the order you accept our <Link to="/terms-conditions" className="underline">terms</Link> and <Link to="/return-refund" className="underline">refund policy</Link>.</p>
      </aside>
    </form>
  );
}
