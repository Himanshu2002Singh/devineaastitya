import ProductGrid from '../components/product/ProductGrid.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function WishlistPage() {
  const { items } = useWishlist();
  usePageTitle('Wishlist');
  if (!items.length) return <EmptyState title="Your wishlist is empty" text="Tap the heart on any product to save it here." action="Go to shop" to="/shop" />;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Wishlist</h1>
      <ProductGrid products={items} columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" />
    </div>
  );
}
