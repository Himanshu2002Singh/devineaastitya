// Small checks shared by the validators. Each returns the cleaned value or throws a 400 with a message for the form.
import { HttpError } from '../utils/HttpError.js';

const fail = message => { throw new HttpError(400, message); };

export function text(value, label, { max = 255, required = true } = {}) {
  const clean = typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
  if (!clean) return required ? fail(`${label} is required.`) : null;
  if (clean.length > max) fail(`${label} must be at most ${max} characters.`);
  return clean;
}

export function email(value, label = 'Email') {
  const clean = text(value, label, { max: 190 })?.toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) fail('Enter a valid email address.');
  return clean;
}

// Indian mobile numbers: 10 digits, optionally with +91 / 0 in front.
export function phone(value, label = 'Phone', { required = true } = {}) {
  const raw = text(value, label, { max: 20, required });
  if (raw == null) return null;
  const digits = raw.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(digits)) fail('Enter a valid 10-digit mobile number.');
  return digits;
}

export function integer(value, label, { min = 0, max = 1e9, required = true } = {}) {
  if (value === '' || value == null) return required ? fail(`${label} is required.`) : null;
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) fail(`${label} must be a whole number from ${min} to ${max}.`);
  return number;
}

// A price typed in rupees (up to 2 decimals), answered in paise.
export function rupees(value, label, { required = true } = {}) {
  if (value === '' || value == null) return required ? fail(`${label} is required.`) : null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 1e8) fail(`${label} must be a price in rupees.`);
  return Math.round(number * 100);
}

export function slug(value, label = 'Slug') {
  const clean = text(value, label, { max: 190 }).toLowerCase().replace(/\s+/g, '-');
  if (/[/?#%\\]/.test(clean)) fail(`${label} can’t contain / ? # % or \\.`);
  return clean;
}

export const slugify = name => String(name).toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}\p{M}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 180);

export function list(value, label, { maxItems = 50, max = 300 } = {}) {
  if (value == null) return [];
  if (!Array.isArray(value) || value.length > maxItems) fail(`${label} must be a list of up to ${maxItems} lines.`);
  return value.map(item => text(item, label, { max, required: false })).filter(Boolean);
}

export const page = value => Math.max(1, Math.min(10000, Number.parseInt(value, 10) || 1));
