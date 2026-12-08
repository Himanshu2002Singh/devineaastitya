import { Link } from 'react-router';
import EmptyState from '../components/ui/EmptyState.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useApi } from '../hooks/useApi.js';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function BlogsPage() {
  const { data } = useApi('/blogs');
  usePageTitle('Blogs');
  if (!data) return <Spinner />;
  if (!data.posts.length) return <EmptyState title="No posts yet" />;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-center text-2xl font-semibold">Welcome to <span className="text-brand">Divinee Asstitva</span></h1>
      <p className="mt-1 text-center font-semibold text-accent">Our Blogs</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.posts.map(post => (
          <Link key={post.id} to={`/blog/${encodeURIComponent(post.slug)}`} className="card overflow-hidden transition hover:shadow-md">
            {post.image && <img src={post.image} alt="" className="aspect-video w-full object-cover" />}
            <div className="p-4">
              <h2 className="font-semibold text-accent">{post.title}</h2>
              {post.excerpt && <p className="mt-2 line-clamp-4 text-sm text-gray-600">{post.excerpt}</p>}
              <span className="mt-3 inline-block text-sm font-semibold text-accent">Read full story »</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
