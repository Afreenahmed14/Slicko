import { createPersistedValue } from './persistedValue';

export type User = {
  id?: string; name: string; phone?: string; email?: string; photo?: string;
  role?: 'customer' | 'seller' | 'admin' | 'delivery' | 'support';
};
type Session = { user: User | null };
const store = createPersistedValue<Session>('slicko.session', { user: null });

export const signIn = (user: User) => store.set({ user });
export const updateUser = (patch: Partial<User>) => {
  const cur = store.get().user;
  if (cur) store.set({ user: { ...cur, ...patch } });
};
export const signOut = () => store.reset();
export function useAuth() {
  const { value, hydrated } = store.use();
  return { user: value.user, role: value.user?.role ?? null, isLoggedIn: !!value.user, hydrated };
}
