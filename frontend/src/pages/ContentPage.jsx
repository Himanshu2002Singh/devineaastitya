import { useParams } from 'react-router';
import Breadcrumbs from '../components/ui/Breadcrumbs.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import RichText from '../components/ui/RichText.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import NotFoundPage from './NotFoundPage.jsx';

// Pages edited in the admin panel (About Us, policies, guides…) at /<slug>, as on the old site.
export default function ContentPage() {
  const { slug } = useParams();
  const { data, error, loading } = useApi(`/pages/${encodeURIComponent(slug)}`);
  usePageTitle(data?.page.title);
  if (error?.status === 404) return <NotFoundPage />;
  if (error) return <div className="mx-auto max-w-4xl px-4"><ErrorMessage error={error} /></div>;
  if (loading || !data) return <Spinner />;
  return (
    <article className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: data.page.title }]} />
      <h1 className="mb-6 text-3xl font-semibold text-brand">{data.page.title}</h1>
      <RichText html={data.page.content} />
    </article>
  );
}
