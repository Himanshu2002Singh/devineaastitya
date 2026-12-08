import { Link } from 'react-router';
import { useApi } from '../../hooks/useApi.js';
import { categoryUrl } from '../../lib/format.js';
import ProductGrid from '../product/ProductGrid.jsx';

// A heading and a grid of one category's products (featured first), for the home page.
export default function ProductList({ title, category, page = 1, perPage = 6, columns = 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' }) {
  const { data } = useApi('/products', { category, sort: 'featured', page, perPage, facets: 0 });
  if (!data?.items.length) return null;
  return (
    <div>
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
        <Link to={categoryUrl(category)} className="shrink-0 text-sm font-semibold text-accent">View all →</Link>
      </div>
      <ProductGrid products={data.items} columns={columns} />
    </div>
  );
}
