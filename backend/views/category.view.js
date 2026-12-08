export const categoryNode = category => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
  parentId: category.parent_id,
  productCount: category.product_count,
  image: category.image,
  ...(category.dos?.length || category.donts?.length ? { dos: category.dos, donts: category.donts } : {}),
  children: (category.children ?? []).map(categoryNode),
});

export const categoryDetail = category => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
  parentId: category.parent_id,
  description: category.description,
  image: category.image,
  dos: category.dos,
  donts: category.donts,
  sortOrder: category.sort_order,
  productCount: category.product_count,
});
