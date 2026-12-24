import React, { createContext, useContext, useMemo, useState } from 'react';
import { authenticate } from '../api.auth';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('slicko_user')) || null; } catch { return null; } });
  const value = useMemo(() => ({ user, ready: true, isAuthed: !!user, login: async creds => { const r = await authenticate('login', creds); setUser(r.user); return r.user; }, register: async data => { const r = await authenticate('signup', data); setUser(r.user); return r.user; }, logout: async () => { localStorage.removeItem('slicko_user'); setUser(null); } }), [user]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
