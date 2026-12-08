import * as Product from '../../models/product.model.js';
import { categoryIndex } from '../../services/catalog.service.js';
import { importProducts } from '../../services/productImport.service.js';
import { HttpError } from '../../utils/HttpError.js';
import { productInput } from '../../validators/admin.validator.js';
import { page as pageNumber } from '../../validators/fields.js';
import { productAdmin } from '../../views/product.view.js';
import { cards } from '../catalog.controller.js';

// GET /api/admin/products?q=&category=&page= — active and hidden products alike.
export async function list(request, response) {
  const index = await categoryIndex();
  const slug = request.query.category;
  const found = slug ? index.bySlug.get(String(slug)) : null;
  const page = pageNumber(request.query.page);
  const { rows, total } = await Product.search(
    { includeInactive: true, search: request.query.q ? String(request.query.q) : null, categoryIds: found ? index.descendantIds(found.id) : undefined },
    { sort: String(request.query.sort ?? 'latest'), page, perPage: 25 },
  );
  const items = await cards(rows, index);
  response.json({
    items: items.map((item, i) => ({ ...item, isActive: Boolean(rows[i].is_active), stock: rows[i].stock, sku: rows[i].sku })),
    total, page, perPage: 25,
  });
}

async function loadAdmin(id) {
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, 'Product not found.');
  const categoryIds = (await Product.categoryIdsOf([id]))[id] ?? [];
  return productAdmin(product, categoryIds, await Product.attributesOf(id));
}

export async function one(request, response) {
  response.json({ product: await loadAdmin(Number(request.params.id) || 0) });
}

export async function create(request, response) {
  const input = productInput(request.body);
  if (await Product.slugTaken(input.slug)) throw new HttpError(409, 'Another product already uses this URL slug.');
  const product = await Product.create(input);
  response.status(201).json({ product: await loadAdmin(product.id) });
}

export async function update(request, response) {
  const id = Number(request.params.id) || 0;
  if (!(await Product.findById(id))) throw new HttpError(404, 'Product not found.');
  const input = productInput(request.body);
  if (await Product.slugTaken(input.slug, id)) throw new HttpError(409, 'Another product already uses this URL slug.');
  await Product.update(id, input);
  response.json({ product: await loadAdmin(id) });
}

// Past orders keep their own copy of name, price and photo, so deleting a product never changes them.
export async function remove(request, response) {
  await Product.remove(Number(request.params.id) || 0);
  response.json({ ok: true });
}

// POST /api/admin/products/import — multipart "file" (.xlsx) plus the import options.
export async function importExcel(request, response) {
  if (!request.file) throw new HttpError(400, 'Choose an Excel file.');
  const { isActive, dryRun } = request.body;
  response.json(await importProducts(request.file.buffer, {
    isActive: isActive === 'true',
    dryRun: dryRun === 'true',
  }));
}
