// The category tree, built from the flat categories table: which categories sit under which, the breadcrumb to
// each, and the do's & don'ts and "about" text a product page borrows from its categories.
import * as Category from '../models/category.model.js';

export async function categoryIndex() {
  const list = await Category.all();
  const byId = new Map(list.map(category => [category.id, category]));
  const bySlug = new Map(list.map(category => [category.slug, category]));
  const children = new Map();
  for (const category of list) {
    const key = category.parent_id ?? 0;
    if (!children.has(key)) children.set(key, []);
    children.get(key).push(category);
  }

  // The category and everything under it.
  const descendantIds = id => [id, ...(children.get(id) ?? []).flatMap(child => descendantIds(child.id))];

  // Root first, ending with the category itself.
  const ancestors = id => {
    const chain = [];
    for (let category = byId.get(id); category && chain.length < 20; category = byId.get(category.parent_id)) chain.unshift(category);
    return chain;
  };

  // Of a product's categories, the deepest one: the most specific label for it ("1 Mukhi" rather than "Rudraksha").
  const deepest = ids => ids.map(id => byId.get(id)).filter(Boolean).sort((a, b) => ancestors(b.id).length - ancestors(a.id).length)[0] ?? null;

  const tree = (parentId = 0) => (children.get(parentId) ?? []).map(category => ({ ...category, children: tree(category.id) }));

  // The nearest category (walking up from the deepest) that has do's & don'ts.
  const guidance = ids => {
    const start = deepest(ids);
    for (const category of start ? ancestors(start.id).reverse() : []) {
      if (category.dos.length || category.donts.length) return { category: category.name, dos: category.dos, donts: category.donts };
    }
    return null;
  };

  return { list, byId, bySlug, children, descendantIds, ancestors, deepest, tree, guidance };
}
