import { useState } from 'react';

// Tick categories from the flat, depth-annotated list GET /api/admin/categories returns.
export default function CategoryPicker({ categories, value, onChange }) {
  const [filter, setFilter] = useState('');
  const shown = filter ? categories.filter(c => c.name.toLowerCase().includes(filter.toLowerCase())) : categories;
  const toggle = id => onChange(value.includes(id) ? value.filter(v => v !== id) : [...value, id]);
  return (
    <div>
      <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Find a category…" className="input mb-2" />
      <ul className="max-h-72 overflow-y-auto rounded-md border border-gray-200 p-2">
        {shown.map(category => (
          <li key={category.id} style={{ paddingLeft: filter ? 0 : category.depth * 16 }}>
            <label className="flex cursor-pointer items-center gap-2 py-0.5 text-sm">
              <input type="checkbox" checked={value.includes(category.id)} onChange={() => toggle(category.id)} className="accent-brand" />
              {category.name}
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-gray-400">Tick the category and its parents so the product shows on each listing.</p>
    </div>
  );
}
