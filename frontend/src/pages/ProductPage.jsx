import { Heart, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import PriceTag from '../components/product/PriceTag.jsx';
import ProductGallery from '../components/product/ProductGallery.jsx';
import ProductGrid from '../components/product/ProductGrid.jsx';
import ProductTabs from '../components/product/ProductTabs.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import QuantityStepper from '../components/ui/QuantityStepper.jsx';
import RichText from '../components/ui/RichText.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { categoryUrl, discountPercent } from '../lib/format.js';

export default function ProductPage() {
  const { slug } = useParams();
  const { data, error, loading, reload } = useApi(`/products/${encodeURIComponent(slug)}`);
  const [quantity, setQuantity] = useState(1);
  const { add } = useCart();
  const wishlist = useWishlist();
  const navigate = useNavigate();
  usePageTitle(data?.product.name);

  if (error?.status === 404) return <EmptyState title="Product not found" text="It may have been sold or removed." action="Browse the shop" to="/shop" />;
  if (error) return <div className="mx-auto max-w-7xl px-4"><ErrorMessage error={error} onRetry={reload} /></div>;
  if (loading || !data) return <Spinner />;

  const { product, related } = data;
  const off = discountPercent(product.price, product.regularPrice);
  const maxQuantity = product.stock == null ? 20 : Math.min(20, product.stock);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs items={[...product.breadcrumbs.map(c => ({ label: c.name, to: categoryUrl(c.slug) })), { label: product.name }]} />
      <div className="grid gap-8 md:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />
        <div>
          {product.category && <p className="text-sm text-gray-500">{product.category}</p>}
          <h1 className="mt-1 text-2xl font-semibold">{product.name}</h1>
          <div className="mt-3 flex items-center gap-3">
            <PriceTag price={product.price} regularPrice={product.regularPrice} large />
            {off > 0 && <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-white">-{off}%</span>}
          </div>
          {product.sku && <p className="mt-2 text-xs text-gray-400">SKU: {product.sku}</p>}
          <RichText html={product.shortDescription} collapsed="max-h-48" className="mt-4 text-sm" />
          {product.inStock ? (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <QuantityStepper value={quantity} onChange={setQuantity} max={maxQuantity} />
              <button type="button" className="btn-primary px-8 py-2.5" onClick={() => add(product, quantity)}>Add to cart</button>
              <button type="button" className="btn-green px-8 py-2.5" onClick={() => { add(product, quantity); navigate('/checkout'); }}>Buy now</button>
              <button type="button" onClick={() => wishlist.toggle(product)} className="rounded-full border border-gray-300 p-2.5" aria-label="Wishlist" aria-pressed={wishlist.has(product.id)}>
                <Heart size={18} className={wishlist.has(product.id) ? 'fill-accent text-accent' : ''} />
              </button>
            </div>
          ) : <p className="mt-6 font-semibold text-gray-500">Out of stock</p>}
          <ul className="mt-6 space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2"><Truck size={16} className="text-brand" />Free, safe delivery across India</li>
            <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-brand" />Pay online, cash on delivery, or 30% advance + rest on delivery</li>
          </ul>
        </div>
      </div>
      <ProductTabs product={product} />
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-xl font-semibold">Related products</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
