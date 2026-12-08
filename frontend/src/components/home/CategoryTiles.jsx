import { Link } from 'react-router';
import { useCatalog } from '../../context/CatalogContext.jsx';
import { HOME_CATEGORIES } from '../../data/home.js';
import { categoryUrl } from '../../lib/format.js';

export default function CategoryTiles() {
  const { bySlug } = useCatalog();
  return (
    <section className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-8 sm:grid-cols-3 lg:grid-cols-5">
      {HOME_CATEGORIES.map(tile => (
        <Link key={tile.slug} to={categoryUrl(tile.slug)} className="card flex items-center gap-3 p-3 transition hover:shadow-md">
          <img src={tile.image} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
          <span>
            <span className="block text-sm leading-tight font-semibold">{tile.label}</span>
            {bySlug.get(tile.slug) && <span className="text-xs text-gray-400">{bySlug.get(tile.slug).productCount} Products</span>}
          </span>
        </Link>
      ))}
    </section>
  );
}
