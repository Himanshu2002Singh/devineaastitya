import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import HtmlEditor from '../../components/admin/HtmlEditor.jsx';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { api } from '../../lib/api.js';

export default function AdminPageEditPage() {
  const { id } = useParams();
  const isNew = id === 'new';
  usePageTitle(isNew ? 'New page' : 'Edit page');
  const loaded = useApi(isNew ? null : `/admin/pages/${id}`);
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', slug: '', kind: 'page', excerpt: '', image: null, content: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => { if (loaded.data) setForm({ ...loaded.data.page, excerpt: loaded.data.page.excerpt ?? '' }); }, [loaded.data]);
  if (loaded.error) return <ErrorMessage error={loaded.error} />;
  if (!isNew && !loaded.data) return <Spinner />;
  const set = key => value => { setForm(f => ({ ...f, [key]: value })); setSaved(false); };

  const save = async event => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { page } = isNew ? await api.post('/admin/pages', form) : await api.put(`/admin/pages/${id}`, form);
      setSaved(true);
      if (isNew) navigate(`/admin/pages/${page.id}`, { replace: true });
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!window.confirm(`Delete “${form.title}”? This can’t be undone.`)) return;
    await api.del(`/admin/pages/${id}`);
    navigate('/admin/pages');
  };

  return (
    <form onSubmit={save} className="space-y-4">
      <Link to="/admin/pages" className="text-sm text-gray-500 hover:text-brand">← Pages & Blogs</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{isNew ? 'New page or post' : form.title}</h1>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm text-brand">Saved ✓</span>}
          {!isNew && <button type="button" onClick={remove} className="text-sm text-accent">Delete</button>}
          <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
      {error && <ErrorMessage error={{ message: error }} />}
      <div className="card grid gap-4 p-5 sm:grid-cols-3">
        <label className="block sm:col-span-2"><span className="label">Title *</span><input className="input" required value={form.title} onChange={e => set('title')(e.target.value)} /></label>
        <label className="block"><span className="label">Type</span>
          <select className="input" value={form.kind} onChange={e => set('kind')(e.target.value)}><option value="page">Page</option><option value="blog">Blog post</option></select>
        </label>
        <label className="block sm:col-span-3"><span className="label">URL slug</span><input className="input" placeholder="made from the title if empty" value={form.slug} onChange={e => set('slug')(e.target.value)} /></label>
        {form.kind === 'blog' && (
          <>
            <label className="block sm:col-span-3"><span className="label">Excerpt (blog list)</span><textarea className="input" rows={2} value={form.excerpt} onChange={e => set('excerpt')(e.target.value)} /></label>
            <div className="sm:col-span-3"><span className="label">Cover photo</span><ImageUploader single value={form.image ? [form.image] : []} onChange={urls => set('image')(urls[0] ?? null)} /></div>
          </>
        )}
      </div>
      <div className="card p-5"><span className="label">Content</span><HtmlEditor value={form.content} onChange={set('content')} minHeight={400} /></div>
    </form>
  );
}
