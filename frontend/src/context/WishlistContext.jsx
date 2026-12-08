import { createContext, useCallback, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

// Saved product cards, kept in the browser.
const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [items, setItems] = useLocalStorage('da_wishlist', []);

  const toggle = useCallback(product => {
    setItems(current => (current.some(item => item.id === product.id)
      ? current.filter(item => item.id !== product.id)
      : [...current, { id: product.id, slug: product.slug, name: product.name, price: product.price, regularPrice: product.regularPrice, image: product.image ?? product.images?.[0] ?? null, category: product.category, inStock: product.inStock }]));
  }, [setItems]);

  const value = useMemo(() => ({ items, toggle, has: id => items.some(item => item.id === id) }), [items, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
