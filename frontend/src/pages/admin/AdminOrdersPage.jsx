import { useSearchParams } from 'react-router';
import OrdersTable from '../../components/admin/OrdersTable.jsx';
import PageHeader from '../../components/admin/PageHeader.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { ORDER_STATUS, PAYMENT_LABEL } from '../../lib/format.js';

export default function AdminOrdersPage() {
  usePageTitle('Orders');
  const [search, setSearch] = useSearchParams();
  const query = { status: search.get('status') ?? '', method: search.get('method') ?? '', q: search.get('q') ?? '', page: Number(search.get('page')) || 1 };
  const { data, error, loading, reload } = useApi('/admin/orders', query);
  const set = changes => setSearch(Object.fromEntries(Object.entries({ ...query, page: 1, ...changes }).filter(([, v]) => v !== '' && v !== 1)));
  return (
    <>
      <PageHeader title="Orders" subtitle={data ? `${data.total} orders` : ''} />
      <div className="mb-4 flex flex-wrap gap-2">
        <input defaultValue={query.q} onKeyDown={e => e.key === 'Enter' && set({ q: e.currentTarget.value })} placeholder="Order #, name, email or phone — press Enter" className="input max-w-xs" />
        <select value={query.status} onChange={e => set({ status: e.target.value })} className="input w-auto">
          <option value="">All statuses</option>
          {Object.entries(ORDER_STATUS).map(([value, { label }]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select value={query.method} onChange={e => set({ method: e.target.value })} className="input w-auto">
          <option value="">All payments</option>
          {Object.entries(PAYMENT_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <ErrorMessage error={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : data && <div className="card"><OrdersTable orders={data.orders} onChanged={reload} /></div>}
      {data && <Pagination page={query.page} total={data.total} perPage={data.perPage} onChange={page => set({ page })} />}
    </>
  );
}
