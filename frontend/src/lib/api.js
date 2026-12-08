// Calls to the server's JSON API (/api/...). Every failure becomes an Error carrying the server's message.
async function request(method, path, body, { isForm = false } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    credentials: 'same-origin',
    headers: isForm ? { 'X-Requested-With': 'fetch' } : body !== undefined ? { 'Content-Type': 'application/json' } : {},
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status}). Try again.`);
    error.status = response.status;
    throw error;
  }
  return data;
}

// Query strings from plain objects; arrays repeat the key, empty values are left out.
export function toQuery(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    for (const item of [value].flat()) if (item !== undefined && item !== null && item !== '') search.append(key, item);
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

export const api = {
  get: (path, params) => request('GET', `${path}${toQuery(params)}`),
  post: (path, body = {}) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  // DELETE carries an empty JSON body: the API only accepts JSON changes (backend/middleware/jsonOnly.middleware.js).
  del: path => request('DELETE', path, {}),
  postForm: (path, form) => request('POST', path, form, { isForm: true }),
  upload: (path, files) => {
    const form = new FormData();
    for (const file of files) form.append('photos', file);
    return request('POST', path, form, { isForm: true });
  },
};
