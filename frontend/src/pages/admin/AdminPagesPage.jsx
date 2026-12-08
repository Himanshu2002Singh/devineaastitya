import { Plus } from 'lucide-react';
import { Link } from 'react-router';
import PageHeader from '../../components/admin/PageHeader.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { formatDate } from '../../lib/format.js';

export default function AdminPagesPage() {
  usePageTitle('Pages & Blogs');
  const { data, error, reload } = useApi('/admin/pages');
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  return (
    <>
      <PageHeader title="Pages & Blogs" subtitle="About, policies, guides and blog posts">
        <Link to="/admin/pages/new" className="btn-primary"><Plus size={16} />New page or post</Link>
      </PageHeader>
      <div className="card overflow-x-auto">
        <table className="data-table">
          <thead><tr className="border-b border-gray-200 text-left text-gray-500"><th className="p-3">Title</th><th>Type</th><th>Address</th><th>Date</th></tr></thead>
          <tbody>
            {data.pages.map(page => (
              <tr key={page.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-3"><Link to={`/admin/pages/${page.id}`} className="font-medium hover:text-accent">{page.title}</Link></td>
                <td>{page.kind === 'blog' ? 'Blog post' : 'Page'}</td>
                <td className="text-xs text-gray-500">{page.kind === 'blog' ? `/blog/${page.slug}` : `/${page.slug}`}</td>
                <td className="text-xs text-gray-500">{formatDate(page.published_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
