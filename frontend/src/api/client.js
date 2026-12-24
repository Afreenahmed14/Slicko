import { API_BASE } from '../config';

// Access token lives in localStorage (per the API catalog); the refresh token is an
// HTTP-only cookie (slicko_refresh) that the browser sends because of credentials: 'include'.
const TOKEN_KEY = 'slicko_access_token';
export const tokenStore = {
  get: () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: t => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* blocked */ } },
  clear: () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* blocked */ } },
};

export class ApiError extends Error {
  constructor(message, status, body) { super(message); this.status = status; this.body = body; }
}

let onUnauthorized = null;
export const setUnauthorizedHandler = fn => { onUnauthorized = fn; };

// Pull a readable message out of 400/422 validation bodies of different shapes.
function messageFrom(status, data) {
  if (status === 429) return 'Too many requests. Please wait a few minutes and try again.';
  if (data && typeof data === 'object') {
    const list = data.errors || data.details;
    if (Array.isArray(list) && list.length) {
      const first = list[0];
      const text = typeof first === 'string' ? first : first?.message || first?.msg;
      if (text) return text;
    }
    if (data.message || data.error) return data.message || data.error;
  }
  return `Request failed (${status})`;
}

async function rawFetch(path, { method, body, form, query, auth, headers: extra, signal }) {
  if (!API_BASE) {
    throw new ApiError('This SLICKO feature requires a backend. The storefront catalogue works without one; server-only account, checkout and order features are unavailable in frontend-only mode.', 0);
  }
  const url = new URL(API_BASE + path);
  if (query) Object.entries(query).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v); });
  const headers = { Accept: 'application/json', ...extra };
  if (body !== undefined && !form) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(url, {
      method, headers, signal,
      credentials: 'include', // needed for the slicko_refresh cookie
      body: form ? form : body !== undefined ? JSON.stringify(body) : undefined, // FormData: browser sets the multipart boundary
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError(`Cannot reach the SLICKO server at ${API_BASE}. Is the backend running?`, 0);
  }
  let data = null;
  const text = await res.text();
  if (text) { try { data = JSON.parse(text); } catch { data = text; } }
  return { res, data };
}

// One refresh at a time, shared by every request that hits a 401.
let refreshing = null;
export function refreshAccessToken() {
  if (!refreshing) {
    refreshing = rawFetch('/auth/refresh', { method: 'POST', auth: false })
      .then(({ res, data }) => {
        if (!res.ok) throw new ApiError(messageFrom(res.status, data), res.status, data);
        const d = data?.data ?? data ?? {};
        const token = d.accessToken || d.token;
        if (!token) throw new ApiError('Refresh did not return an access token.', 500, data);
        tokenStore.set(token);
        return token;
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}

/**
 * request(path, { method, body | form, query, auth, headers, signal })
 *  - body: JSON object; form: FormData (multipart uploads)
 *  - auth: false for public endpoints
 */
export async function request(path, opts = {}) {
  const { method = 'GET', auth = true, retry = true } = opts;
  let { res, data } = await rawFetch(path, { ...opts, method, auth });

  // Expired access token → refresh once, then replay the request.
  if (res.status === 401 && auth && retry && !path.startsWith('/auth/')) {
    try {
      await refreshAccessToken();
      ({ res, data } = await rawFetch(path, { ...opts, method, auth }));
    } catch (e) {
      tokenStore.clear();
      if (onUnauthorized) onUnauthorized();
      throw e instanceof ApiError && e.status !== 0 ? new ApiError('Your session has expired. Please sign in again.', 401, data) : e;
    }
  }
  if (!res.ok) {
    if (res.status === 401 && auth && onUnauthorized && !path.startsWith('/auth/')) onUnauthorized();
    throw new ApiError(messageFrom(res.status, data), res.status, data);
  }
  return data;
}
