import { ArrowLeft, ArrowRight, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../lib/api.js';

// A list of photo URLs: upload more, reorder (the first is the main photo), remove.
export default function ImageUploader({ value, onChange, max = 15, single = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const upload = async event => {
    const files = [...event.target.files].slice(0, single ? 1 : 8);
    event.target.value = '';
    if (!files.length) return;
    setBusy(true);
    setError(null);
    try {
      const { urls } = await api.upload('/admin/uploads', files);
      onChange(single ? urls.slice(0, 1) : [...value, ...urls].slice(0, max));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  };

  const move = (index, step) => {
    const next = [...value];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div key={src} className="relative h-24 w-24 overflow-hidden rounded-lg border border-gray-200">
            <img src={src} alt="" className="h-full w-full object-cover" />
            {i === 0 && !single && <span className="absolute top-1 left-1 rounded bg-brand px-1 text-[10px] text-white">Main</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-0.5 text-white">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move left" className="disabled:opacity-30"><ArrowLeft size={14} /></button>
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove photo"><X size={14} /></button>
              <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move right" className="disabled:opacity-30"><ArrowRight size={14} /></button>
            </div>
          </div>
        ))}
        {value.length < (single ? 1 : max) && (
          <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 text-xs text-gray-500 hover:border-brand hover:text-brand">
            <Upload size={18} />{busy ? 'Uploading…' : 'Upload'}
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple={!single} onChange={upload} className="sr-only" disabled={busy} />
          </label>
        )}
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <p className="mt-1 text-xs text-gray-400">JPEG, PNG or WebP, up to 5 MB each.</p>
    </div>
  );
}
