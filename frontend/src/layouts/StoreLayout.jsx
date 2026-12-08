import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import ConnectBanner from '../components/layout/ConnectBanner.jsx';
import Footer from '../components/layout/Footer.jsx';
import Header from '../components/layout/Header.jsx';
import TopBar from '../components/layout/TopBar.jsx';
import CartToast from '../components/ui/CartToast.jsx';

export default function StoreLayout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar />
      <Header />
      <main className="flex-1"><Outlet /></main>
      <ConnectBanner />
      <Footer />
      <CartToast />
    </div>
  );
}
