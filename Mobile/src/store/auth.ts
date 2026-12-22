import { createPersistedValue } from './persistedValue';

/** `photo` is a small square JPEG (data URI) picked in Edit Profile. TODO(backend): upload it and keep the URL instead. */
export type User = { name: string; phone?: string; email?: string; photo?: string };
type Session = { user: User | null };

const store = createPersistedValue<Session>('slicko.session', { user: null });

/**
 * Device-local session so the Profile flow can be built and tested.
 * TODO(backend): replace with real login (OTP) and keep the token in expo-secure-store, not AsyncStorage.
 */
export const signIn = (user: User) => store.set({ user });
/** Merge changes into the signed-in user (keeps the photo etc.). */
export const updateUser = (patch: Partial<User>) => {
  const cur = store.get().user;
  if (cur) store.set({ user: { ...cur, ...patch } });
};
export const signOut = () => store.reset();

export function useAuth() {
  const { value, hydrated } = store.use();
  return { user: value.user, isLoggedIn: !!value.user, hydrated };
}
