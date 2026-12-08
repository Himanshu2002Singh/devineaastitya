import { Heart, Menu, ShoppingCart, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { SITE } from '../../data/site.js';
import MainNav from './MainNav.jsx';
import MobileMenu from './MobileMenu.jsx';
import SearchBox from './SearchBox.jsx';

const Badge = ({ count }) => (count > 0 ? (
  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">{count}</span>
) : null);

export default function Header() {
  const { count } = useCart();
  const wishlist = useWishlist();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <button type="button" className="lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
        <Link to="/" className="flex shrink-0 flex-col items-center">
          <img src={SITE.logo} alt={SITE.name} className="h-11 w-auto sm:h-14" />
          <span className="text-[10px] font-semibold text-accent sm:text-[11px]">{SITE.tagline}</span>
        </Link>
        <SearchBox className="mx-auto hidden max-w-xl flex-1 md:block" />
        <nav className="ml-auto flex items-center gap-5 md:ml-0" aria-label="Account">
          {user?.isAdmin && <Link to="/admin" className="hidden text-xs font-semibold text-brand sm:inline">Admin</Link>}
          <Link to="/wishlist" className="relative text-gray-700 hover:text-accent" aria-label="Wishlist"><Heart size={21} /><Badge count={wishlist.items.length} /></Link>
          <Link to="/my-account" className="text-gray-700 hover:text-accent" aria-label="My account"><User size={21} /></Link>
          <Link to="/cart" className="relative text-gray-700 hover:text-accent" aria-label="Cart"><ShoppingCart size={21} /><Badge count={count} /></Link>
        </nav>
      </div>
      <div className="px-4 pb-3 md:hidden"><SearchBox /></div>
      <MainNav />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
