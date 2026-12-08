import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Outlet } from 'react-router';
import AuthForms from '../components/account/AuthForms.jsx';
import AdminSidebar from '../components/admin/AdminSidebar.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { SITE } from '../data/site.js';

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  if (loading) return <Spinner />;
  if (!user?.isAdmin) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <h1 className="mb-2 text-2xl font-semibold">Admin panel</h1>
        <p className="mb-6 text-sm text-gray-500">{user ? 'This account doesn’t have staff access. Log in with an admin account.' : 'Log in with your admin account.'}</p>
        {user ? <button type="button" onClick={logout} className="btn-outline">Log out</button> : <AuthForms />}
      </div>
    );
  }
  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 bg-night transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-white/10 p-4">
          <img src={SITE.logo} alt={SITE.name} className="h-9 rounded bg-white p-1" />
          <button type="button" className="text-white lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        <AdminSidebar onNavigate={() => setOpen(false)} />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3">
          <button type="button" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
          <span className="text-sm text-gray-500">Signed in as <strong className="text-ink">{user.name}</strong></span>
          <button type="button" onClick={logout} className="text-sm font-medium text-accent">Log out</button>
        </header>
        <main className="p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
