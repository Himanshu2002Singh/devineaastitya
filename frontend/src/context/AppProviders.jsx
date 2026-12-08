import { AuthProvider } from './AuthContext.jsx';
import { CartProvider } from './CartContext.jsx';
import { CatalogProvider } from './CatalogContext.jsx';
import { WishlistProvider } from './WishlistContext.jsx';

export default function AppProviders({ children }) {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CartProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </CartProvider>
      </CatalogProvider>
    </AuthProvider>
  );
}
