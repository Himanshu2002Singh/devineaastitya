import { useParams } from 'react-router';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import RichText from '../components/ui/RichText.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDate } from '../lib/format.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function BlogPostPage() {
  const { slug } = useParams();
  const { data, error } = useApi(`/pages/${encodeURIComponent(slug)}`);
  usePageTitle(data?.page.title);
  if (error) return <NotFoundPage />;
  if (!data) return <Spinner />;
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ label: 'Blogs', to: '/blogs' }, { label: data.page.title }]} />
      <h1 className="text-3xl font-semibold">{data.page.title}</h1>
      <p className="mt-1 mb-6 text-sm text-gray-500">{formatDate(data.page.published_at)}</p>
      <RichText html={data.page.content} />
    </article>
  );
}
