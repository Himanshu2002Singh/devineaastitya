import { FileText, FolderTree, LayoutDashboard, Mail, Package, ShoppingBag, Store, Users } from 'lucide-react';
import { NavLink } from 'react-router';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/pages', label: 'Pages & Blogs', icon: FileText },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
];

export default function AdminSidebar({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1 p-3" aria-label="Admin">
      {LINKS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavigate}
          className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}>
          <Icon size={17} />{label}
        </NavLink>
      ))}
      <NavLink to="/" className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 hover:text-white"><Store size={17} />View store</NavLink>
    </nav>
  );
}
