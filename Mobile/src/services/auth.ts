import { signIn, signOut, type User } from '../store/auth';
import { clearAuthTokens, getRefreshToken, saveAuthTokens, setRefreshHandler } from './authToken';

// const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');
const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '');
type BackendUser = { _id?: string; id?: string; firstName?: string; lastName?: string; name?: string; phone?: string; email?: string; role?: User['role'] };
type AuthPayload = { accessToken: string; refreshToken: string; user: BackendUser; seller?: { status?: string } };
type Envelope<T> = { success?: boolean; message?: string; data?: T; error?: { message?: string } };

export class AuthError extends Error {
  constructor(message: string, public status?: number) { super(message); this.name = 'AuthError'; }
}
async function post<T>(path: string, body?: unknown): Promise<T> {
  if (!BASE_URL) throw new AuthError('Backend is not configured. Set EXPO_PUBLIC_API_BASE_URL.');
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify(body ?? {}),
    });
  } catch { throw new AuthError('Could not reach SLICKO server. Check the API URL and network.'); }
  const json = await response.json().catch(() => ({})) as Envelope<T>;
  if (!response.ok) throw new AuthError(json.error?.message || json.message || `Authentication failed (${response.status})`, response.status);
  return (json.data ?? json) as T;
}
const mapUser = (u: BackendUser): User => ({
  id: u._id || u.id, name: u.name || [u.firstName, u.lastName].filter(Boolean).join(' ') || 'SLICKO User',
  phone: u.phone || '', email: u.email || '', role: u.role || 'customer',
});
async function establish(payload: AuthPayload) {
  if (!payload.accessToken || !payload.refreshToken || !payload.user) throw new AuthError('The server returned an incomplete login session.');
  await saveAuthTokens(payload.accessToken, payload.refreshToken);
  signIn(mapUser(payload.user));
  return { user: mapUser(payload.user), role: payload.user.role, sellerStatus: payload.seller?.status };
}
export async function customerLogin(email: string, password: string) {
  return establish(await post<AuthPayload>('/auth/login', { email: email.trim().toLowerCase(), password }));
}
export async function customerRegister(input: { firstName: string; lastName?: string; email: string; phone?: string; password: string }) {
  return establish(await post<AuthPayload>('/auth/register', { ...input, email: input.email.trim().toLowerCase() }));
}
export async function sellerLogin(email: string, password: string) {
  return establish(await post<AuthPayload>('/seller/auth/login', { email: email.trim().toLowerCase(), password }));
}
export async function sellerRegister(input: {
  firstName: string; lastName?: string; email: string; password: string; storeName: string;
  businessType?: string; contactName: string; phone: string;
  address: { line1: string; city: string; state: string; postalCode: string; country?: string };
}) {
  return post<{ seller: { status: string } }>('/seller/auth/register', input);
}
export async function refreshSession(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) { await clearAuthTokens(); signOut(); return null; }
  try {
    const payload = await post<AuthPayload>('/auth/refresh', { refreshToken });
    await saveAuthTokens(payload.accessToken, payload.refreshToken);
    return payload.accessToken;
  } catch {
    await clearAuthTokens(); signOut(); return null;
  }
}
setRefreshHandler(refreshSession);
export async function logout() {
  const refreshToken = await getRefreshToken();
  try { if (refreshToken) await post('/auth/logout', { refreshToken }); } catch { /* local logout must still complete */ }
  await clearAuthTokens();
  signOut();
}
