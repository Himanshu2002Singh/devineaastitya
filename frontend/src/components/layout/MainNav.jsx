import { ChevronDown } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { useCatalog } from '../../context/CatalogContext.jsx';
import { MAIN_MENU } from '../../data/menu.js';
import { categoryUrl } from '../../lib/format.js';

// A category's dropdown: its sub-categories as columns, each listing its own sub-categories (one level deep).
function CategoryDropdown({ category }) {
  const columns = category.children;
  if (!columns.length) return null;
  const wide = columns.some(column => column.children.length);
  return (
    <div className={`absolute top-full left-0 z-50 hidden rounded-b-lg bg-white p-4 text-ink shadow-xl ring-1 ring-gray-100 group-hover:block ${wide ? 'w-[min(90vw,760px)]' : 'w-60'}`}>
      <div className={wide ? 'grid grid-cols-3 gap-x-6 gap-y-4' : 'space-y-1'}>
        {columns.map(column => (
          <div key={column.id}>
            <Link to={categoryUrl(column.slug)} className="block py-1 text-sm font-semibold hover:text-accent">{column.name}</Link>
            {column.children.length > 0 && (
              <ul className="mt-1 max-h-64 space-y-0.5 overflow-y-auto">
                {column.children.map(child => (
                  <li key={child.id}>
                    <Link to={categoryUrl(child.slug)} className="block py-0.5 text-[13px] text-gray-600 hover:text-accent">{child.name}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      <Link to={categoryUrl(category.slug)} className="mt-4 inline-block text-xs font-semibold text-accent">Shop all {category.name} →</Link>
    </div>
  );
}

function LinkDropdown({ links }) {
  return (
    <div className="absolute top-full left-0 z-50 hidden w-56 rounded-b-lg bg-white py-2 text-ink shadow-xl ring-1 ring-gray-100 group-hover:block">
      {links.map(link => <Link key={link.to} to={link.to} className="block px-4 py-1.5 text-sm hover:bg-brand-light hover:text-brand">{link.label}</Link>)}
    </div>
  );
}

export default function MainNav() {
  const { bySlug } = useCatalog();
  return (
    <nav className="hidden bg-brand lg:block" aria-label="Main">
      <ul className="mx-auto flex max-w-7xl items-center justify-center px-4">
        {MAIN_MENU.map(item => {
          const category = item.category ? bySlug.get(item.category) : null;
          const to = item.category ? categoryUrl(item.category) : item.to;
          const hasDropdown = Boolean(category?.children.length || item.children);
          return (
            <li key={item.label} className="group relative">
              <NavLink to={to} className={({ isActive }) => `flex items-center gap-1 whitespace-nowrap px-2 py-3 text-[12px] font-medium text-white xl:px-3.5 xl:text-[13px] transition hover:bg-brand-dark ${isActive ? 'bg-brand-dark' : ''}`}>
                {item.label}
                {hasDropdown && <ChevronDown size={14} />}
              </NavLink>
              {category && <CategoryDropdown category={category} />}
              {item.children && <LinkDropdown links={item.children} />}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
