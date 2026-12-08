import * as User from '../../models/user.model.js';
import { HttpError } from '../../utils/HttpError.js';
import { page as pageNumber } from '../../validators/fields.js';
import { userView } from '../../views/user.view.js';

export async function list(request, response) {
  const page = pageNumber(request.query.page);
  const { rows, total } = await User.list({ search: request.query.q ? String(request.query.q).slice(0, 100) : '', page });
  response.json({ users: rows.map(userView), total, page, perPage: 25 });
}

// PATCH /api/admin/users/:id/admin — give or take staff access. Nobody can remove their own.
export async function setAdmin(request, response) {
  const id = Number(request.params.id) || 0;
  if (id === request.user.id) throw new HttpError(409, 'You can’t change your own staff access.');
  if (!(await User.findById(id))) throw new HttpError(404, 'User not found.');
  await User.setAdmin(id, Boolean(request.body.isAdmin));
  response.json({ user: userView(await User.findById(id)) });
}
