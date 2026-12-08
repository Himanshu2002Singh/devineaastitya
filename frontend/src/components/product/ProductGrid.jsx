import ProductCard from './ProductCard.jsx';

export default function ProductGrid({ products, columns = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' }) {
  return (
    <div className={`grid gap-3 sm:gap-4 ${columns}`}>
      {products.map(product => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}
