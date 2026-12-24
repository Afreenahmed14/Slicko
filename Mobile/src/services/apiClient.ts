/**
 * Reusable API client. Base URL comes from EXPO_PUBLIC_API_BASE_URL — nothing
 * production-specific is hardcoded. When it is not set, calls fail fast with
 * `NOT_CONFIGURED` so screens can show an honest state (not fake data).
 *
 * Additions for cart/checkout (all backwards compatible):
 *  - PUT / PATCH, custom headers (e.g. Idempotency-Key)
 *  - Authorization header from the auth-token hook (authToken.ts), when a token exists
 *  - `OFFLINE` error when the device has no connection (via NetInfo)
 *  - structured error bodies: `{ error: { code, message, fields } }` -> ApiError.serverCode / .fields
 */
import NetInfo from '@react-native-community/netinfo';

import { getAuthToken, refreshAuthToken } from './authToken';

export type ApiErrorCode = 'NOT_CONFIGURED' | 'NETWORK' | 'OFFLINE' | 'TIMEOUT' | 'HTTP' | 'PARSE';

export class ApiError extends Error {
  constructor(
    public code: ApiErrorCode,
    message: string,
    public status?: number,
    /** Backend error code (e.g. COUPON_EXPIRED), when the error body provides one. */
    public serverCode?: string,
    /** Field-level validation messages from the backend. */
    public fields?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');
export const isApiConfigured = () => !!BASE_URL;

type Query = Record<string, string | number | boolean | null | undefined>;
type Options = {
  params?: Query;
  signal?: AbortSignal;
  timeoutMs?: number;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
};

async function isOffline(): Promise<boolean> {
  try {
    return (await NetInfo.fetch()).isConnected === false;
  } catch {
    return false; // never block a request because the probe itself failed
  }
}

export async function apiRequest<T>(
  path: string,
  { params, signal, timeoutMs = 12000, method = 'GET', body, headers }: Options = {},
): Promise<T> {
  if (!BASE_URL) throw new ApiError('NOT_CONFIGURED', 'EXPO_PUBLIC_API_BASE_URL is not set');
  if (await isOffline()) throw new ApiError('OFFLINE', 'You appear to be offline');

  const qs = params
    ? '?' +
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';

  const token = await getAuthToken();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort('timeout'), timeoutMs);
  signal?.addEventListener('abort', () => ctrl.abort(signal.reason));

  try {
    const makeRequest = (accessToken: string | null) => fetch(`${BASE_URL}${path}${qs}`, {
      method,
      signal: ctrl.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : null),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : null),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    let res = await makeRequest(token);
    if (res.status === 401) {
      const renewed = await refreshAuthToken();
      if (renewed) res = await makeRequest(renewed);
    }
    if (!res.ok) {
      let message = `Request failed (${res.status})`;
      let serverCode: string | undefined;
      let fields: Record<string, string> | undefined;
      try {
        const e = (await res.json())?.error;
        if (e && typeof e === 'object') {
          if (typeof e.message === 'string') message = e.message;
          if (typeof e.code === 'string') serverCode = e.code;
          if (e.fields && typeof e.fields === 'object') fields = e.fields;
        }
      } catch {
        /* non-JSON error body: keep the generic message */
      }
      throw new ApiError('HTTP', message, res.status, serverCode, fields);
    }
    try {
      return (await res.json()) as T;
    } catch {
      throw new ApiError('PARSE', 'Invalid response from server');
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (ctrl.signal.aborted && ctrl.signal.reason === 'timeout') throw new ApiError('TIMEOUT', 'The request timed out');
    if (signal?.aborted) throw e; // caller cancelled — let it propagate untouched
    throw new ApiError('NETWORK', 'Network error');
  } finally {
    clearTimeout(timer);
  }
}
