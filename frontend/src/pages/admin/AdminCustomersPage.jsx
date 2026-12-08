import { useSearchParams } from 'react-router';
import PageHeader from '../../components/admin/PageHeader.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { api } from '../../lib/api.js';
import { formatDate } from '../../lib/format.js';

export default function AdminCustomersPage() {
  usePageTitle('Customers');
  const { user: me } = useAuth();
  const [search, setSearch] = useSearchParams();
  const query = { q: search.get('q') ?? '', page: Number(search.get('page')) || 1 };
  const { data, error, loading, reload } = useApi('/admin/users', query);
  const toggleAdmin = async user => {
    if (!window.confirm(user.isAdmin ? `Remove staff access for ${user.email}?` : `Give ${user.email} full access to this admin panel?`)) return;
    try { await api.patch(`/admin/users/${user.id}/admin`, { isAdmin: !user.isAdmin }); reload(); } catch (e) { window.alert(e.message); }
  };
  return (
    <>
      <PageHeader title="Customers" subtitle={data ? `${data.total} accounts` : ''} />
      <input defaultValue={query.q} onKeyDown={e => e.key === 'Enter' && setSearch(e.currentTarget.value ? { q: e.currentTarget.value } : {})} placeholder="Name, email or phone — press Enter" className="input mb-4 max-w-xs" />
      <ErrorMessage error={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : data && (
        <div className="card overflow-x-auto">
          <table className="data-table">
            <thead><tr className="border-b border-gray-200 text-left text-gray-500"><th className="p-3">Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {data.users.map(user => (
                <tr key={user.id} className="border-b border-gray-100">
                  <td className="p-3 font-medium">{user.name}{user.isAdmin && <span className="ml-2 rounded bg-brand-light px-1.5 text-[10px] font-semibold text-brand">STAFF</span>}</td>
                  <td>{user.email}</td>
                  <td>{user.phone ?? '—'}</td>
                  <td>{user.orderCount}</td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td className="pr-3 text-right">{user.id !== me.id && <button type="button" onClick={() => toggleAdmin(user)} className="text-xs text-gray-500 hover:text-brand">{user.isAdmin ? 'Remove staff' : 'Make staff'}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={query.page} total={data.total} perPage={data.perPage} onChange={page => setSearch({ ...(query.q ? { q: query.q } : {}), page })} />}
    </>
  );
}
