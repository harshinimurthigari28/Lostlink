export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');
export const saveSession = ({ token, user }) => { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); };
export const clearSession = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); };

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  const res = await fetch(`/api${path}`, { method, headers, body: body ? (isForm ? body : JSON.stringify(body)) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
export const CATEGORIES = ['ID / Cards', 'Electronics', 'Books', 'Bags', 'Keys', 'Clothing', 'Bottles', 'Other'];
