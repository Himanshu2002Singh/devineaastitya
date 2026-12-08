import { HttpError } from '../utils/HttpError.js';
import { email, phone, text } from './fields.js';

function password(value) {
  if (typeof value !== 'string' || value.length < 8) throw new HttpError(400, 'Password must be at least 8 characters.');
  if (value.length > 200) throw new HttpError(400, 'Password is too long.');
  return value;
}

export const registerInput = body => ({
  name: text(body.name, 'Name', { max: 120 }),
  email: email(body.email),
  phone: phone(body.phone, 'Phone', { required: false }),
  password: password(body.password),
});

export const loginInput = body => ({
  email: email(body.email),
  password: text(body.password, 'Password', { max: 200 }),
});
