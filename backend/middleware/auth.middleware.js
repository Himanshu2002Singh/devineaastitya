import * as User from '../models/user.model.js';
import { HttpError } from '../utils/HttpError.js';
import { readSession } from '../utils/session.js';

// The signed-in customer from the session cookie, or null. A cookie from before the latest password change no longer counts.
async function sessionUser(request) {
  const session = readSession(request);
  const user = session && await User.findById(session.uid);
  return user && user.session_version === (session.v ?? 0) ? user : null;
}

export async function loadUser(request, response, next) {
  request.user = await sessionUser(request);
  next();
}

export async function requireUser(request, response, next) {
  request.user = await sessionUser(request);
  if (!request.user) throw new HttpError(401, 'Sign in to continue.');
  next();
}

export async function requireAdmin(request, response, next) {
  request.user = await sessionUser(request);
  if (!request.user) throw new HttpError(401, 'Sign in to continue.');
  if (!request.user.is_admin) throw new HttpError(403, 'This page is for Divinee Asstitva staff only.');
  next();
}
