import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';

// The cart lives in the browser. Prices here are only for display: the server prices every order itself.
const CartContext = createContext(null);
const MAX_QUANTITY = 20;

export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage('da_cart', []);
  const [notice, setNotice] = useState(null); // the product just added, for the toast

  const add = useCallback((product, quantity = 1) => {
    setItems(current => {
      const existing = current.find(item => item.productId === product.id);
      if (existing) return current.map(item => (item.productId === product.id ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + quantity) } : item));
      return [...current, { productId: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image ?? product.images?.[0] ?? null, quantity }];
    });
    setNotice({ name: product.name, at: Date.now() });
  }, [setItems]);

  const update = useCallback((productId, quantity) => {
    setItems(current => current.map(item => (item.productId === productId ? { ...item, quantity: Math.max(1, Math.min(MAX_QUANTITY, quantity)) } : item)));
  }, [setItems]);

  const remove = useCallback(productId => setItems(current => current.filter(item => item.productId !== productId)), [setItems]);
  const clear = useCallback(() => setItems([]), [setItems]);

  const value = useMemo(() => ({
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    add, update, remove, clear, notice, dismissNotice: () => setNotice(null),
  }), [items, add, update, remove, clear, notice]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
