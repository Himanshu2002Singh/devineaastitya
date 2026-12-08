import { Link } from 'react-router';

// items: [{ label, to? }] — the last one is the current page.
export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 text-xs text-gray-500">
      <Link to="/" className="hover:text-brand">Home</Link>
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`}>
          <span className="mx-1.5">/</span>
          {item.to && i < items.length - 1 ? <Link to={item.to} className="hover:text-brand">{item.label}</Link> : <span className="text-gray-700">{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}
