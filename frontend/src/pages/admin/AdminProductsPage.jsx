import { FileSpreadsheet, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import PageHeader from '../../components/admin/PageHeader.jsx';
import ProductImport from '../../components/admin/ProductImport.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { api } from '../../lib/api.js';
import { formatPrice, productUrl } from '../../lib/format.js';

export default function AdminProductsPage() {
  usePageTitle('Products');
  const [importing, setImporting] = useState(false);
  const [search, setSearch] = useSearchParams();
  const query = { q: search.get('q') ?? '', category: search.get('category') ?? '', page: Number(search.get('page')) || 1 };
  const { data, error, loading, reload } = useApi('/admin/products', query);
  const categories = useApi('/admin/categories');
  const set = changes => setSearch(Object.fromEntries(Object.entries({ ...query, page: 1, ...changes }).filter(([, v]) => v !== '' && v !== 1)));

  const remove = async product => {
    if (!window.confirm(`Delete “${product.name}”? Past orders keep their copy. To stop selling it for now, untick “Show in store” instead.`)) return;
    try { await api.del(`/admin/products/${product.id}`); reload(); } catch (e) { window.alert(e.message); }
  };

  return (
    <>
      <PageHeader title="Products" subtitle={data ? `${data.total} products` : ''}>
        <button type="button" onClick={() => setImporting(true)} className="btn-outline"><FileSpreadsheet size={16} />Import Excel</button>
        <Link to="/admin/products/new" className="btn-primary"><Plus size={16} />Add product</Link>
      </PageHeader>
      {importing && <ProductImport onDone={reload} onClose={() => setImporting(false)} />}
      <div className="mb-4 flex flex-wrap gap-2">
        <input defaultValue={query.q} onKeyDown={e => e.key === 'Enter' && set({ q: e.currentTarget.value })} placeholder="Name or SKU — press Enter" className="input max-w-xs" />
        <select value={query.category} onChange={e => set({ category: e.target.value })} className="input w-auto max-w-xs">
          <option value="">All categories</option>
          {(categories.data?.categories ?? []).map(c => <option key={c.id} value={c.slug}>{'— '.repeat(c.depth)}{c.name}</option>)}
        </select>
      </div>
      <ErrorMessage error={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : data && (
        <div className="card overflow-x-auto">
          <table className="data-table min-w-[640px]">
            <thead><tr className="border-b border-gray-200 text-left text-gray-500"><th className="p-3">Product</th><th className="hidden xl:table-cell">Category</th><th>Price</th><th>Stock</th><th>Status</th><th /></tr></thead>
            <tbody>
              {data.items.map(product => (
                <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {product.image ? <img src={product.image} alt="" className="h-11 w-11 rounded object-cover" /> : <div className="h-11 w-11 rounded bg-gray-100" />}
                      <div className="min-w-0">
                        <Link to={`/admin/products/${product.id}`} className="line-clamp-2 font-medium hover:text-accent">{product.name}</Link>
                        {product.sku && <span className="text-xs text-gray-400">{product.sku}</span>}
                      </div>
                    </div>
                  </td>
                  <td className="hidden max-w-48 text-xs text-gray-500 xl:table-cell">{product.category}</td>
                  <td className="whitespace-nowrap">{formatPrice(product.price)}{product.regularPrice && <del className="block text-xs text-gray-400">{formatPrice(product.regularPrice)}</del>}</td>
                  <td>{product.stock ?? '—'}</td>
                  <td className="whitespace-nowrap">{product.isActive ? <span className="text-xs font-semibold text-brand">In store</span> : <span className="text-xs text-gray-400">Hidden</span>}</td>
                  <td className="space-x-3 pr-3 text-right whitespace-nowrap">
                    <a href={productUrl(product.slug)} target="_blank" rel="noreferrer" className="text-xs text-gray-500 hover:text-brand">View</a>
                    <Link to={`/admin/products/${product.id}`} className="text-xs font-semibold text-brand">Edit</Link>
                    <button type="button" onClick={() => remove(product)} className="text-xs text-accent">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={query.page} total={data.total} perPage={data.perPage} onChange={page => set({ page })} />}
    </>
  );
}
