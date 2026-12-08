import { Heart } from 'lucide-react';
import { Link } from 'react-router';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { discountPercent, productUrl } from '../../lib/format.js';
import PriceTag from './PriceTag.jsx';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const wishlist = useWishlist();
  const saved = wishlist.has(product.id);
  const off = discountPercent(product.price, product.regularPrice);
  return (
    <article className="group card relative flex flex-col overflow-hidden p-2.5 transition hover:shadow-md">
      {off > 0 && <span className="absolute top-3 left-3 z-10 rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">-{off}%</span>}
      <button
        type="button"
        onClick={() => wishlist.toggle(product)}
        aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={saved}
        className="absolute top-3 right-3 z-10 rounded-full bg-white/90 p-1.5 shadow-sm"
      >
        <Heart size={15} className={saved ? 'fill-accent text-accent' : 'text-gray-500'} />
      </button>
      <Link to={productUrl(product.slug)} className="block aspect-[3/4] overflow-hidden rounded-lg bg-gray-50">
        {product.image
          ? <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-contain transition duration-300 group-hover:scale-105" />
          : <div className="flex h-full items-center justify-center text-xs text-gray-400">No photo</div>}
      </Link>
      <div className="flex flex-1 flex-col px-1 pt-3 text-center">
        {product.category && <p className="text-[11px] text-gray-400">{product.category}</p>}
        <Link to={productUrl(product.slug)} className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-snug hover:text-accent">{product.name}</Link>
        <div className="mt-auto pt-2">
          <PriceTag price={product.price} regularPrice={product.regularPrice} />
          {product.inStock
            ? <button type="button" onClick={() => add(product)} className="btn-primary mt-2 px-4 py-1.5 text-[11px] uppercase">Add to cart</button>
            : <p className="mt-2 text-xs font-semibold text-gray-400">Out of stock</p>}
        </div>
      </div>
    </article>
  );
}
