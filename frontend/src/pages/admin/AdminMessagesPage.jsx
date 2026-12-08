import { useState } from 'react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { api } from '../../lib/api.js';
import { formatDateTime } from '../../lib/format.js';

export default function AdminMessagesPage() {
  usePageTitle('Messages');
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi('/admin/messages', { page });
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  const act = action => async () => { try { await action(); reload(); } catch (e) { window.alert(e.message); } };
  return (
    <>
      <PageHeader title="Messages" subtitle={`${data.unread} unread of ${data.total} from the contact form`} />
      {!data.rows.length && <p className="text-sm text-gray-500">No messages yet.</p>}
      <div className="space-y-3">
        {data.rows.map(m => (
          <article key={m.id} className={`card p-4 ${m.is_read ? '' : 'border-l-4 border-l-accent'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p><strong>{m.name}</strong> · <a href={`mailto:${m.email}`} className="text-accent">{m.email}</a>{m.phone && <> · <a href={`tel:${m.phone}`}>{m.phone}</a></>}</p>
              <span className="text-xs text-gray-400">{formatDateTime(m.created_at)}</span>
            </div>
            {m.subject && <p className="mt-1 text-sm font-medium">{m.subject}</p>}
            <p className="mt-2 text-sm whitespace-pre-line text-gray-700">{m.message}</p>
            <div className="mt-3 flex gap-4 text-xs">
              {!m.is_read && <button type="button" onClick={act(() => api.post(`/admin/messages/${m.id}/read`))} className="font-semibold text-brand">Mark as read</button>}
              <button type="button" onClick={() => window.confirm('Delete this message?') && act(() => api.del(`/admin/messages/${m.id}`))()} className="text-accent">Delete</button>
            </div>
          </article>
        ))}
      </div>
      <Pagination page={page} total={data.total} perPage={25} onChange={setPage} />
    </>
  );
}
