import { ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { categoryUrl } from '../../lib/format.js';

function Section({ title, children, startOpen = true }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <div className="border-b border-gray-100 py-4">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between text-xs font-semibold tracking-wider text-ink uppercase" aria-expanded={open}>
        {title}<ChevronDown size={14} className={open ? 'rotate-180' : ''} />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function CategoryLinks({ nodes, current }) {
  return (
    <ul className="space-y-1">
      {nodes.map(node => (
        <li key={node.id}>
          <Link to={categoryUrl(node.slug)} className={`flex justify-between gap-2 text-sm hover:text-accent ${node.slug === current ? 'font-semibold text-accent' : 'text-gray-600'}`}>
            <span>{node.name}</span><span className="text-xs text-gray-400">({node.productCount})</span>
          </Link>
          {node.children.length > 0 && (node.slug === current || node.children.some(child => child.slug === current)) && (
            <div className="mt-1 ml-3 border-l border-gray-100 pl-3"><CategoryLinks nodes={node.children} current={current} /></div>
          )}
        </li>
      ))}
    </ul>
  );
}

// filters: { min, max, attr: ['Name|Value', ...] }; onChange receives the next filters.
export default function FilterSidebar({ categories, currentSlug, facets, filters, onChange }) {
  const [min, setMin] = useState(filters.min ?? '');
  const [max, setMax] = useState(filters.max ?? '');
  useEffect(() => { setMin(filters.min ?? ''); setMax(filters.max ?? ''); }, [filters.min, filters.max]);
  const toggle = key => onChange({ ...filters, attr: filters.attr.includes(key) ? filters.attr.filter(a => a !== key) : [...filters.attr, key] });
  const applyPrice = event => { event.preventDefault(); onChange({ ...filters, min, max }); };

  return (
    <aside className="card px-4">
      {categories.length > 0 && <Section title="Categories"><CategoryLinks nodes={categories} current={currentSlug} /></Section>}
      {facets?.price && facets.price.max > 0 && (
        <Section title="Price">
          <form onSubmit={applyPrice} className="flex items-center gap-2">
            <input type="number" min="0" value={min} onChange={e => setMin(e.target.value)} placeholder={String(Math.floor(facets.price.min))} className="input px-2" aria-label="Minimum price" />
            <span className="text-gray-400">–</span>
            <input type="number" min="0" value={max} onChange={e => setMax(e.target.value)} placeholder={String(Math.ceil(facets.price.max))} className="input px-2" aria-label="Maximum price" />
            <button type="submit" className="btn-green px-3 py-2 text-xs">Go</button>
          </form>
        </Section>
      )}
      {(facets?.attributes ?? []).map(({ name, values }, i) => (
        <Section key={name} title={name} startOpen={i < 4}>
          <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {values.map(({ value, count }) => {
              const key = `${name}|${value}`;
              return (
                <li key={key}>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                    <input type="checkbox" checked={filters.attr.includes(key)} onChange={() => toggle(key)} className="accent-brand" />
                    <span className="flex-1">{value}</span><span className="text-xs text-gray-400">({count})</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Section>
      ))}
      {(filters.attr.length > 0 || filters.min || filters.max) && (
        <div className="py-4"><button type="button" onClick={() => onChange({ attr: [], min: '', max: '' })} className="text-sm font-semibold text-accent">Clear all filters</button></div>
      )}
    </aside>
  );
}
