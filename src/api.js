import { API_BASE_URL } from './config';

// Small auth helpers using localStorage
const TOKEN_KEY = 'authToken';
const USERNAME_KEY = 'authUsername';
const USER_KEY = 'authUser';

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function setUsername(name) {
  if (name) localStorage.setItem(USERNAME_KEY, name);
}

export function getUsername() {
  return localStorage.getItem(USERNAME_KEY);
}

export function clearUsername() {
  localStorage.removeItem(USERNAME_KEY);
}

export function setUser(user) {
  if (!user) return;
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.warn('setUser failed', e);
  }
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
}

// Minimal API wrapper around fetch that prefixes requests with API_BASE_URL
// and handles JSON request/response and basic error paths. It will attach
// Authorization header if a token is present in localStorage.
export async function apiFetch(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;

  const token = getToken();
  const defaultHeaders = { 'Content-Type': 'application/json' };
  if (token) {
    defaultHeaders['Authorization'] = `Token ${token}`;
  }

  const opts = {
    credentials: 'include', // adjust if you rely on cookies / sessions
    headers: { ...(options.headers || {}), ...defaultHeaders },
    ...options,
  };

  if (opts.body && typeof opts.body !== 'string') {
    opts.body = JSON.stringify(opts.body);
  }

  const res = await fetch(url, opts);

  const contentType = res.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    const err = new Error(data?.message || res.statusText || 'API error');
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

// Example helpers
export const Api = {
  get: (path) => apiFetch(path, { method: 'GET' }),
  post: (path, body) => apiFetch(path, { method: 'POST', body }),
  put: (path, body) => apiFetch(path, { method: 'PUT', body }),
  del: (path) => apiFetch(path, { method: 'DELETE' }),
  // token helpers accessible via import { Api, setToken } from './api'
  setToken,
  getToken,
  clearToken,
  setUsername,
  getUsername,
  clearUsername,
  setUser,
  getUser,
  clearUser,
};
