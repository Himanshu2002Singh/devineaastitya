import { createContext, useContext, useMemo } from 'react';
import { useApi } from '../hooks/useApi.js';

// The category tree, loaded once for menus, sidebars and the Do's & Don'ts page.
const CatalogContext = createContext({ categories: [], bySlug: new Map() });

export function CatalogProvider({ children }) {
  const { data } = useApi('/categories');
  const value = useMemo(() => {
    const categories = data?.categories ?? [];
    const bySlug = new Map();
    const walk = nodes => nodes.forEach(node => { bySlug.set(node.slug, node); walk(node.children); });
    walk(categories);
    return { categories, bySlug };
  }, [data]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
