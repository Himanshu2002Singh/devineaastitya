import { CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router';
import { useCart } from '../../context/CartContext.jsx';

export default function CartToast() {
  const { notice, dismissNotice } = useCart();
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(dismissNotice, 3500);
    return () => clearTimeout(timer);
  }, [notice, dismissNotice]);
  if (!notice) return null;
  return (
    <div className="fixed right-4 bottom-4 z-50 flex max-w-sm items-start gap-3 rounded-xl bg-white p-4 shadow-xl ring-1 ring-gray-200" role="status">
      <CheckCircle2 className="mt-0.5 shrink-0 text-brand" size={20} />
      <div className="text-sm">
        <p className="font-medium">Added to cart</p>
        <p className="line-clamp-2 text-gray-500">{notice.name}</p>
        <Link to="/cart" onClick={dismissNotice} className="mt-2 inline-block font-semibold text-accent">View cart →</Link>
      </div>
    </div>
  );
}
