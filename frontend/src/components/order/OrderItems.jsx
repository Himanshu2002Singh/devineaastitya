import { Link } from 'react-router';
import { formatPrice, productUrl } from '../../lib/format.js';

export default function OrderItems({ items }) {
  return (
    <ul className="divide-y divide-gray-100">
      {items.map(item => (
        <li key={`${item.slug}-${item.price}`} className="flex items-center gap-3 py-3">
          {item.image ? <img src={item.image} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <div className="h-14 w-14 rounded-lg bg-gray-100" />}
          <div className="min-w-0 flex-1">
            <Link to={productUrl(item.slug)} className="line-clamp-2 text-sm font-medium hover:text-accent">{item.name}</Link>
            <p className="text-xs text-gray-500">{formatPrice(item.price)} × {item.quantity}</p>
          </div>
          <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
        </li>
      ))}
    </ul>
  );
}
