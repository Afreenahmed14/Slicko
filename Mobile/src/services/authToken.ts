/**
 * Auth-token hook point. The app has no login yet, so the default provider returns null
 * and no Authorization header is sent. When auth is built, register the real provider once
 * at startup:  setAuthTokenProvider(() => tokenStore.getAccessToken());
 */
type Provider = () => string | null | undefined | Promise<string | null | undefined>;

let provider: Provider = () => null;

export const setAuthTokenProvider = (p: Provider) => {
  provider = p;
};

export const getAuthToken = async (): Promise<string | null> => {
  try {
    return (await provider()) ?? null;
  } catch {
    return null;
  }
};
