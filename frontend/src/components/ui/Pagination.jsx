// Page links: first, last, and two either side of the current page.
export default function Pagination({ page, total, perPage, onChange }) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;
  const shown = [...new Set([1, pages, ...[-2, -1, 0, 1, 2].map(d => page + d)])].filter(p => p >= 1 && p <= pages).sort((a, b) => a - b);
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-1" aria-label="Pages">
      {shown.map((p, i) => (
        <span key={p} className="flex items-center gap-1">
          {i > 0 && p - shown[i - 1] > 1 && <span className="px-1 text-gray-400">…</span>}
          <button
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`h-9 min-w-9 rounded-full px-3 text-sm ${p === page ? 'bg-brand text-white' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            {p}
          </button>
        </span>
      ))}
    </nav>
  );
}
