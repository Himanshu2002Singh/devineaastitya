// The store owner's first admin account, from ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env.
import * as User from '../models/user.model.js';
import { hashPassword } from '../utils/password.js';

export async function ensureAdminAccount() {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password || !process.env.DATABASE_URL) return null;
  const existing = await User.findByEmail(email.toLowerCase());
  if (existing) return null;
  if (password.length < 12) return 'ADMIN_PASSWORD must be at least 12 characters; admin account not created.';
  await User.create({ name: 'Store admin', email: email.toLowerCase(), passwordHash: await hashPassword(password), isAdmin: true });
  return `Admin account created for ${email}.`;
}
