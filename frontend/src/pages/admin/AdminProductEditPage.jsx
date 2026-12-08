import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import AttributeEditor from '../../components/admin/AttributeEditor.jsx';
import CategoryPicker from '../../components/admin/CategoryPicker.jsx';
import HtmlEditor from '../../components/admin/HtmlEditor.jsx';
import ImageUploader from '../../components/admin/ImageUploader.jsx';
import ErrorMessage from '../../components/ui/ErrorMessage.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import { useApi } from '../../hooks/useApi.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { api } from '../../lib/api.js';

const EMPTY = { name: '', slug: '', sku: '', price: '', regularPrice: '', stock: '', shortDescription: '', description: '', images: [], categoryIds: [], attributes: [], isActive: true, isFeatured: false };

export default function AdminProductEditPage() {
  const { id } = useParams();
  const isNew = id === 'new';
  usePageTitle(isNew ? 'Add product' : 'Edit product');
  const loaded = useApi(isNew ? null : `/admin/products/${id}`);
  const categories = useApi('/admin/categories');
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const p = loaded.data?.product;
    if (p) setForm({ ...EMPTY, ...p, sku: p.sku ?? '', regularPrice: p.regularPrice ?? '', stock: p.stock ?? '', shortDescription: p.shortDescription ?? '', description: p.description ?? '' });
  }, [loaded.data]);

  if (loaded.error) return <ErrorMessage error={loaded.error} />;
  if ((!isNew && !loaded.data) || !categories.data) return <Spinner />;

  const set = key => value => { setForm(f => ({ ...f, [key]: value })); setSaved(false); };
  const input = key => ({ value: form[key], onChange: e => set(key)(e.target.value) });

  const save = async event => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = { ...form, stock: form.stock === '' ? null : Number(form.stock) };
      const { product } = isNew ? await api.post('/admin/products', body) : await api.put(`/admin/products/${id}`, body);
      setSaved(true);
      if (isNew) navigate(`/admin/products/${product.id}`, { replace: true });
      else setForm(f => ({ ...f, slug: product.slug }));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save}>
      <Link to="/admin/products" className="text-sm text-gray-500 hover:text-brand">← Products</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{isNew ? 'Add product' : form.name || 'Edit product'}</h1>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm text-brand">Saved ✓</span>}
          <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
        </div>
      </div>
      {error && <ErrorMessage error={{ message: error }} />}
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card space-y-4 p-5">
            <label className="block"><span className="label">Name *</span><input className="input" required {...input('name')} /></label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="label">URL slug</span><input className="input" placeholder="made from the name if empty" {...input('slug')} /></label>
              <label className="block"><span className="label">SKU</span><input className="input" {...input('sku')} /></label>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block"><span className="label">Selling price (₹) *</span><input className="input" type="number" min="0" step="0.01" required {...input('price')} /></label>
              <label className="block"><span className="label">Regular price / MRP (₹)</span><input className="input" type="number" min="0" step="0.01" {...input('regularPrice')} /></label>
              <label className="block"><span className="label">Stock</span><input className="input" type="number" min="0" placeholder="blank = not tracked" {...input('stock')} /></label>
            </div>
          </section>
          <section className="card p-5"><h2 className="label">Photos (optional — add now or later)</h2><ImageUploader value={form.images} onChange={set('images')} /></section>
          <section className="card p-5"><h2 className="label">Short description (next to the price)</h2><HtmlEditor value={form.shortDescription} onChange={set('shortDescription')} /></section>
          <section className="card p-5"><h2 className="label">Description (Description tab)</h2><HtmlEditor value={form.description} onChange={set('description')} minHeight={300} /></section>
        </div>
        <div className="space-y-6">
          <section className="card space-y-3 p-5">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={e => set('isActive')(e.target.checked)} className="accent-brand" />Show in store</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isFeatured} onChange={e => set('isFeatured')(e.target.checked)} className="accent-brand" />Featured</label>
          </section>
          <section className="card p-5"><h2 className="label">Categories *</h2><CategoryPicker categories={categories.data.categories} value={form.categoryIds} onChange={set('categoryIds')} /></section>
          <section className="card p-5"><h2 className="label">Attributes (shop filters)</h2><AttributeEditor value={form.attributes} onChange={set('attributes')} /></section>
        </div>
      </div>
    </form>
  );
}
