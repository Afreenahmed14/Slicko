/**
 * Shared plumbing for the cart/checkout services.
 *  - `commerceRequest` unwraps the `{ success: true, data }` envelope (raw bodies are accepted too).
 *  - `singleFlight` de-duplicates identical in-flight calls (double taps, re-renders).
 *  - `isDevMock` is the ONLY switch that selects the clearly-labelled development mock:
 *    it is on only when no backend URL is configured AND the build is a dev build.
 *    A real API that fails never falls back to mock data.
 */
import { ApiError, apiRequest, isApiConfigured } from '../apiClient';

export const isDevMock = () => !isApiConfigured() && __DEV__;

type Envelope<T> = { success?: boolean; data?: T };

export async function commerceRequest<T>(
  path: string,
  opts: Parameters<typeof apiRequest>[1] = {},
): Promise<T> {
  const res = await apiRequest<Envelope<T> | T>(path, opts);
  if (res && typeof res === 'object' && 'success' in res && 'data' in res) return (res as Envelope<T>).data as T;
  return res as T;
}

const inflight = new Map<string, Promise<unknown>>();
/** Calls with the same key share one promise until it settles. */
export function singleFlight<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const existing = inflight.get(key);
  if (existing) return existing as Promise<T>;
  const p = fn().finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

/** Thrown when the backend is not configured and we are NOT in a dev build (e.g. a release build). */
export const notConfigured = (what: string) => new ApiError('NOT_CONFIGURED', `${what}: API not configured`);

/** Human-readable message for any error thrown by the services. */
export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    switch (e.code) {
      case 'OFFLINE':
        return 'You’re offline. Check your connection and try again.';
      case 'TIMEOUT':
        return 'The server took too long to respond. Please try again.';
      case 'NETWORK':
        return 'Couldn’t reach the server. Please try again.';
      case 'NOT_CONFIGURED':
        return e.message.includes('gateway') ? e.message : 'The backend is not connected yet.';
      default:
        return e.message;
    }
  }
  return 'Something went wrong. Please try again.';
}
