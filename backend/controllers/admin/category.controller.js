import * as Category from '../../models/category.model.js';
import { categoryIndex } from '../../services/catalog.service.js';
import { HttpError } from '../../utils/HttpError.js';
import { categoryInput } from '../../validators/admin.validator.js';
import { categoryDetail } from '../../views/category.view.js';

// GET /api/admin/categories — flat list in tree order, each with its depth, for tables and pickers.
export async function list(request, response) {
  const index = await categoryIndex();
  const flat = [];
  const walk = (nodes, depth) => nodes.forEach(node => { flat.push({ ...categoryDetail(node), depth }); walk(node.children, depth + 1); });
  walk(index.tree(), 0);
  response.json({ categories: flat });
}

async function checkedInput(request, id = 0) {
  const input = categoryInput(request.body);
  if (await Category.slugTaken(input.slug, id)) throw new HttpError(409, 'Another category already uses this URL slug.');
  if (input.parent_id) {
    const index = await categoryIndex();
    if (!index.byId.has(input.parent_id)) throw new HttpError(400, 'The parent category doesn’t exist.');
    if (id && index.descendantIds(id).includes(input.parent_id)) throw new HttpError(400, 'A category can’t sit inside itself or its own sub-categories.');
  }
  return input;
}

export async function create(request, response) {
  response.status(201).json({ category: categoryDetail(await Category.create(await checkedInput(request))) });
}

export async function update(request, response) {
  const id = Number(request.params.id) || 0;
  if (!(await Category.findById(id))) throw new HttpError(404, 'Category not found.');
  response.json({ category: categoryDetail(await Category.update(id, await checkedInput(request, id))) });
}

// Products only lose this category; they stay in the store under their other categories.
export async function remove(request, response) {
  const id = Number(request.params.id) || 0;
  const index = await categoryIndex();
  if (index.children.get(id)?.length) throw new HttpError(409, 'Move or delete its sub-categories first.');
  await Category.remove(id);
  response.json({ ok: true });
}
