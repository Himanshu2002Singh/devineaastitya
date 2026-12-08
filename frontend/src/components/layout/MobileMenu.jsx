import { ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useCatalog } from '../../context/CatalogContext.jsx';
import { MAIN_MENU } from '../../data/menu.js';
import { categoryUrl } from '../../lib/format.js';

function Branch({ label, to, links, onNavigate }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-b border-gray-100">
      <div className="flex items-center justify-between">
        <Link to={to} onClick={onNavigate} className="flex-1 py-3 text-sm font-medium">{label}</Link>
        {links.length > 0 && (
          <button type="button" onClick={() => setOpen(!open)} className="p-3" aria-label={`Show ${label} sections`} aria-expanded={open}>
            <ChevronDown size={16} className={open ? 'rotate-180' : ''} />
          </button>
        )}
      </div>
      {open && (
        <ul className="pb-2 pl-4">
          {links.map(link => <li key={link.to}><Link to={link.to} onClick={onNavigate} className="block py-1.5 text-sm text-gray-600">{link.label}</Link></li>)}
        </ul>
      )}
    </li>
  );
}

export default function MobileMenu({ open, onClose }) {
  const { bySlug } = useCatalog();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button type="button" className="absolute inset-0 bg-black/40" onClick={onClose} aria-label="Close menu" />
      <aside className="absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-y-auto bg-white px-5 py-4 shadow-xl">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold">Menu</span>
          <button type="button" onClick={onClose} aria-label="Close menu"><X /></button>
        </div>
        <ul>
          {MAIN_MENU.map(item => {
            const category = item.category ? bySlug.get(item.category) : null;
            const links = category
              ? category.children.map(child => ({ label: child.name, to: categoryUrl(child.slug) }))
              : item.children ?? [];
            return <Branch key={item.label} label={item.label} to={item.category ? categoryUrl(item.category) : item.to} links={links} onNavigate={onClose} />;
          })}
        </ul>
      </aside>
    </div>
  );
}
