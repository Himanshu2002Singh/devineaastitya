import { toRupees } from '../utils/money.js';

const plain = html => (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// What a product card needs. `category` is the label shown above the name.
export const productCard = (product, category = null) => ({
  id: product.id,
  name: product.name,
  slug: product.slug,
  price: toRupees(product.price),
  regularPrice: product.regular_price > product.price ? toRupees(product.regular_price) : null,
  image: product.images[0] ?? null,
  inStock: product.stock == null || product.stock > 0,
  category: category?.name ?? null,
});

export const productDetail = (product, { breadcrumbs, attributes, guidance, about }) => ({
  ...productCard(product, breadcrumbs.at(-1)),
  sku: product.sku,
  images: product.images,
  stock: product.stock,
  // Many imported products repeat the description as the summary; show it once, in the Description tab.
  shortDescription: plain(product.short_description) === plain(product.description) ? null : product.short_description,
  description: product.description,
  attributes,
  breadcrumbs: breadcrumbs.map(({ name, slug }) => ({ name, slug })),
  guidance,
  about,
});

// Everything the admin edit form shows.
export const productAdmin = (product, categoryIds, attributes) => ({
  id: product.id,
  name: product.name,
  slug: product.slug,
  sku: product.sku,
  shortDescription: product.short_description,
  description: product.description,
  price: toRupees(product.price),
  regularPrice: toRupees(product.regular_price),
  stock: product.stock,
  images: product.images,
  isActive: Boolean(product.is_active),
  isFeatured: Boolean(product.is_featured),
  categoryIds,
  attributes,
  updatedAt: product.updated_at,
});
