import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { useApi } from '../../hooks/useApi.js';
import ProductCard from '../product/ProductCard.jsx';

// Most-ordered products (featured ones until there are orders), as a row that scrolls sideways.
export default function BestSellers() {
  const { data } = useApi('/products', { sort: 'popular', perPage: 12, facets: 0 });
  const track = useRef(null);
  if (!data?.items.length) return null;
  const scroll = direction => track.current?.scrollBy({ left: direction * track.current.clientWidth, behavior: 'smooth' });
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold sm:text-2xl">Best Sellers</h2>
          <p className="mt-1 text-sm text-gray-500">Our customers’ favourites.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} aria-label="Previous products" className="rounded-full border border-gray-200 p-2 hover:border-brand hover:text-brand"><ChevronLeft size={16} /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Next products" className="rounded-full border border-gray-200 p-2 hover:border-brand hover:text-brand"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div ref={track} className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:gap-4">
        {data.items.map(product => (
          <div key={product.id} className="w-[calc(50%-0.375rem)] shrink-0 snap-start sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.8rem)]">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
