// /api/pages — content pages (about, policies, guides) and blog posts.
import * as Message from '../models/message.model.js';
import * as Page from '../models/page.model.js';
import { HttpError } from '../utils/HttpError.js';
import { contactInput } from '../validators/contact.validator.js';

export async function blogs(request, response) {
  response.json({ posts: await Page.list('blog') });
}

export async function page(request, response) {
  const found = await Page.findBySlug(request.params.slug);
  if (!found) throw new HttpError(404, 'This page doesn’t exist.');
  response.json({ page: found });
}

// POST /api/contact — the contact form; staff read messages in the admin panel.
export async function contact(request, response) {
  await Message.create(contactInput(request.body));
  response.status(201).json({ ok: true });
}
