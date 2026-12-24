import * as SecureStore from 'expo-secure-store';

const ACCESS_KEY = 'slicko.access-token';
const REFRESH_KEY = 'slicko.refresh-token';
type RefreshHandler = () => Promise<string | null>;
let refreshHandler: RefreshHandler | null = null;
let refreshing: Promise<string | null> | null = null;

export const setAuthTokenProvider = (_provider: () => string | null | undefined | Promise<string | null | undefined>) => {
  // Kept for backwards compatibility; the token is now read from SecureStore.
};
export const getAuthToken = async (): Promise<string | null> => {
  try { return await SecureStore.getItemAsync(ACCESS_KEY); } catch { return null; }
};
export const saveAuthTokens = async (accessToken: string, refreshToken: string) => {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_KEY, refreshToken),
  ]);
};
export const getRefreshToken = async () => {
  try { return await SecureStore.getItemAsync(REFRESH_KEY); } catch { return null; }
};
export const clearAuthTokens = async () => {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_KEY),
    SecureStore.deleteItemAsync(REFRESH_KEY),
  ]);
};
export const setRefreshHandler = (handler: RefreshHandler) => { refreshHandler = handler; };
export const refreshAuthToken = async (): Promise<string | null> => {
  if (!refreshHandler) return null;
  if (!refreshing) refreshing = refreshHandler().finally(() => { refreshing = null; });
  return refreshing;
};
