import { Plus } from 'lucide-react';
import { useState } from 'react';
import HtmlEditor from '../../components/admin/HtmlEditor.jsx';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import PageHeader from '../../components/admin/PageHeader.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { api } from '../../lib/api.js';
import { categoryUrl } from '../../lib/format.js';

const blank = { id: null, name: '', slug: '', parentId: '', description: '', image: null, dos: [], donts: [], sortOrder: 0 };
const lines = text => text.split('\n').map(s => s.trim()).filter(Boolean);

function CategoryForm({ category, categories, onSaved, onCancel }) {
  const [form, setForm] = useState({ ...category, parentId: category.parentId ?? '', dosText: category.dos.join('\n'), dontsText: category.donts.join('\n') });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = key => value => setForm(f => ({ ...f, [key]: value }));
  const save = async event => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const body = { ...form, parentId: form.parentId || null, dos: lines(form.dosText), donts: lines(form.dontsText) };
    try {
      if (form.id) await api.put(`/admin/categories/${form.id}`, body);
      else await api.post('/admin/categories', body);
      onSaved();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={save} className="card space-y-4 p-5">
      <h2 className="font-semibold">{form.id ? `Edit “${category.name}”` : 'New category'}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Name *</span><input className="input" required value={form.name} onChange={e => set('name')(e.target.value)} /></label>
        <label className="block"><span className="label">URL slug</span><input className="input" placeholder="made from the name if empty" value={form.slug} onChange={e => set('slug')(e.target.value)} /></label>
        <label className="block"><span className="label">Parent</span>
          <select className="input" value={form.parentId} onChange={e => set('parentId')(e.target.value)}>
            <option value="">— Top level —</option>
            {categories.filter(c => c.id !== form.id).map(c => <option key={c.id} value={c.id}>{'— '.repeat(c.depth)}{c.name}</option>)}
          </select>
        </label>
        <label className="block"><span className="label">Menu order</span><input className="input" type="number" value={form.sortOrder} onChange={e => set('sortOrder')(e.target.value)} /></label>
      </div>
      <div><span className="label">Header photo</span><ImageUploader single value={form.image ? [form.image] : []} onChange={urls => set('image')(urls[0] ?? null)} /></div>
      <div><span className="label">Description (category page header and “About” tab)</span><HtmlEditor value={form.description} onChange={set('description')} minHeight={160} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Do’s (one per line)</span><textarea className="input" rows={5} value={form.dosText} onChange={e => set('dosText')(e.target.value)} /></label>
        <label className="block"><span className="label">Don’ts (one per line)</span><textarea className="input" rows={5} value={form.dontsText} onChange={e => set('dontsText')(e.target.value)} /></label>
      </div>
      <p className="text-xs text-gray-400">Do’s & Don’ts show on every product under this category and on the Do’s & Don’ts page (top-level categories).</p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save category'}</button>
        <button type="button" className="btn-outline" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function AdminCategoriesPage() {
  usePageTitle('Categories');
  const { data, error, reload } = useApi('/admin/categories');
  const [editing, setEditing] = useState(null);
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  const remove = async category => {
    if (!window.confirm(`Delete “${category.name}”? Its products stay in the store under their other categories.`)) return;
    try { await api.del(`/admin/categories/${category.id}`); reload(); } catch (e) { window.alert(e.message); }
  };
  return (
    <>
      <PageHeader title="Categories" subtitle={`${data.categories.length} categories`}>
        <button type="button" className="btn-primary" onClick={() => setEditing(blank)}><Plus size={16} />Add category</button>
      </PageHeader>
      {editing && <div className="mb-6"><CategoryForm key={editing.id ?? 'new'} category={editing} categories={data.categories} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} /></div>}
      <div className="card overflow-x-auto">
        <table className="data-table">
          <thead><tr className="border-b border-gray-200 text-left text-gray-500"><th className="p-3">Name</th><th>Products</th><th>Do’s/Don’ts</th><th /></tr></thead>
          <tbody>
            {data.categories.map(category => (
              <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="p-2.5" style={{ paddingLeft: 12 + category.depth * 20 }}>
                  <span className={category.depth ? '' : 'font-semibold'}>{category.name}</span>
                </td>
                <td>{category.productCount}</td>
                <td className="text-xs text-gray-500">{category.dos.length || category.donts.length ? `${category.dos.length} / ${category.donts.length}` : ''}</td>
                <td className="space-x-3 pr-3 text-right whitespace-nowrap">
                  <a href={categoryUrl(category.slug)} target="_blank" rel="noreferrer" className="text-xs text-gray-500 hover:text-brand">View</a>
                  <button type="button" onClick={() => { setEditing(category); window.scrollTo(0, 0); }} className="text-xs font-semibold text-brand">Edit</button>
                  <button type="button" onClick={() => remove(category)} className="text-xs text-accent">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
