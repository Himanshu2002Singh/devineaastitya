// Content pages, blog posts, contact messages and photo uploads.
import * as Message from '../../models/message.model.js';
import * as Page from '../../models/page.model.js';
import { HttpError } from '../../utils/HttpError.js';
import { savePhotos } from '../../utils/uploads.js';
import { pageInput } from '../../validators/admin.validator.js';
import { page as pageNumber } from '../../validators/fields.js';

export async function pages(request, response) {
  response.json({ pages: await Page.list() });
}

export async function page(request, response) {
  const found = await Page.findById(Number(request.params.id) || 0);
  if (!found) throw new HttpError(404, 'Page not found.');
  response.json({ page: found });
}

export async function createPage(request, response) {
  const input = pageInput(request.body);
  if (await Page.findBySlug(input.slug)) throw new HttpError(409, 'Another page already uses this URL slug.');
  response.status(201).json({ page: await Page.create(input) });
}

export async function updatePage(request, response) {
  const id = Number(request.params.id) || 0;
  if (!(await Page.findById(id))) throw new HttpError(404, 'Page not found.');
  const input = pageInput(request.body);
  const other = await Page.findBySlug(input.slug);
  if (other && other.id !== id) throw new HttpError(409, 'Another page already uses this URL slug.');
  response.json({ page: await Page.update(id, input) });
}

export async function removePage(request, response) {
  await Page.remove(Number(request.params.id) || 0);
  response.json({ ok: true });
}

export async function messages(request, response) {
  response.json(await Message.list({ page: pageNumber(request.query.page) }));
}

export async function readMessage(request, response) {
  await Message.markRead(Number(request.params.id) || 0);
  response.json({ ok: true });
}

export async function removeMessage(request, response) {
  await Message.remove(Number(request.params.id) || 0);
  response.json({ ok: true });
}

// POST /api/admin/uploads — multipart "photos"; answers their URLs.
export async function upload(request, response) {
  response.status(201).json({ urls: await savePhotos(request.files) });
}
