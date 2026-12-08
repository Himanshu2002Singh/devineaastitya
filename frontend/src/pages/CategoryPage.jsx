import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import FilterSidebar from '../components/product/FilterSidebar.jsx';
import ProductGrid from '../components/product/ProductGrid.jsx';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import RichText from '../components/ui/RichText.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useCatalog } from '../context/CatalogContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { categoryUrl } from '../lib/format.js';

const SORTS = [['latest', 'Latest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['name', 'Name']];

// /shop, /shop?q=…, and /product-category/<parent>/<child>/… (old WordPress links: the last part is the category).
export default function CategoryPage() {
  const params = useParams();
  const slug = params['*']?.split('/').filter(Boolean).pop() ?? null;
  const [search, setSearch] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const { categories } = useCatalog();

  const filters = { attr: search.getAll('attr'), min: search.get('min') ?? '', max: search.get('max') ?? '' };
  const page = Number(search.get('page')) || 1;
  const sort = search.get('sort') ?? 'latest';
  const q = search.get('q') ?? '';

  const header = useApi(slug ? `/categories/${encodeURIComponent(slug)}` : null);
  const list = useApi('/products', { category: slug, q, sort, page, perPage: 12, min: filters.min, max: filters.max, attr: filters.attr });

  const category = header.data?.category;
  usePageTitle(category?.name ?? (q ? `Search: ${q}` : 'Shop'));

  const update = changes => {
    const next = new URLSearchParams(search);
    for (const [key, value] of Object.entries(changes)) {
      next.delete(key);
      for (const item of [value].flat()) if (item !== '' && item != null) next.append(key, item);
    }
    if (!('page' in changes)) next.delete('page');
    setSearch(next);
  };

  if (header.error?.status === 404) return <EmptyState title="Category not found" text="It may have been renamed or removed." action="Go to shop" to="/shop" />;

  const sidebarCategories = category
    ? (header.data.children.length ? header.data.children : categories.filter(c => c.slug === header.data.breadcrumbs[0]?.slug).flatMap(c => c.children))
    : categories;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs items={category ? header.data.breadcrumbs.map(c => ({ label: c.name, to: categoryUrl(c.slug) })) : [{ label: q ? `Search results for “${q}”` : 'Shop' }]} />
      {category && (
        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-start">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold text-accent sm:text-3xl">{category.name}</h1>
            <RichText html={category.description} collapsed="max-h-40" className="mt-3 text-sm" />
          </div>
          {category.image && (
            <img src={category.image} alt={category.name} className="aspect-[4/3] w-full rounded-xl bg-gray-50 object-contain md:w-72" />
          )}
        </div>
      )}
      {!category && <h1 className="mb-6 text-2xl font-semibold">{q ? `Search results for “${q}”` : 'Shop'}</h1>}

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className={`${showFilters ? 'block' : 'hidden'} w-full shrink-0 lg:block lg:w-64`}>
          <FilterSidebar categories={sidebarCategories} currentSlug={slug} facets={list.data?.facets} filters={filters}
            onChange={next => update({ attr: next.attr, min: next.min, max: next.max })} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              {list.data ? `Showing ${list.data.total ? (page - 1) * list.data.perPage + 1 : 0}–${Math.min(page * list.data.perPage, list.data.total)} of ${list.data.total} results` : ' '}
            </p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setShowFilters(!showFilters)} className="btn-outline px-3 py-1.5 text-xs lg:hidden"><SlidersHorizontal size={14} />Filters</button>
              <select value={sort} onChange={e => update({ sort: e.target.value })} className="input w-auto py-1.5" aria-label="Sort by">
                {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
          </div>
          <ErrorMessage error={list.error} onRetry={list.reload} />
          {list.loading && !list.data ? <Spinner /> : list.data?.items.length
            ? <ProductGrid products={list.data.items} />
            : !list.loading && <EmptyState title="No products found" text="Try removing a filter or searching for something else." />}
          {list.data && <Pagination page={page} total={list.data.total} perPage={list.data.perPage} onChange={p => { update({ page: p }); window.scrollTo(0, 0); }} />}
        </div>
      </div>
    </div>
  );
}
