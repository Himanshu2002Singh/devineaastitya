// /api/auth — accounts with email and password; the session is a signed cookie (utils/session.js).
import * as User from '../models/user.model.js';
import { HttpError } from '../utils/HttpError.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { endSession, startSession } from '../utils/session.js';
import { loginInput, registerInput } from '../validators/auth.validator.js';
import { userView } from '../views/user.view.js';

export async function register(request, response) {
  const input = registerInput(request.body);
  if (await User.findByEmail(input.email)) throw new HttpError(409, 'An account with this email already exists. Sign in instead.');
  const user = await User.create({ ...input, passwordHash: await hashPassword(input.password) });
  startSession(request, response, user);
  response.status(201).json({ user: userView(user) });
}

export async function login(request, response) {
  const { email, password } = loginInput(request.body);
  const user = await User.findByEmail(email);
  if (!user || !(await verifyPassword(password, user.password_hash))) throw new HttpError(401, 'Wrong email or password.');
  startSession(request, response, user);
  response.json({ user: userView(user) });
}

export function logout(request, response) {
  endSession(request, response);
  response.json({ ok: true });
}

export function me(request, response) {
  response.json({ user: userView(request.user) });
}
