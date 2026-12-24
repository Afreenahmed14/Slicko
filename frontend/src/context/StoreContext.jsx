import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { account, auth, cart as cartApi, isBackendId, orders as ordersApi, wishlist as wishApi } from '../api/services';
import { setUnauthorizedHandler, tokenStore } from '../api/client';
import { API_BASE } from '../config';

const StoreContext = createContext(null);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ } };
// The backend cart is keyed by productId (no variant support), so one line per product.
const lineKey = item => String(item.id);
const uid = () => Math.random().toString(36).slice(2, 10);
// Server-owned data is cleared on sign-out so the next person on this browser never sees it.
const ACCOUNT_KEYS = ['slicko_cart', 'slicko_wishlist', 'slicko_orders', 'slicko_addresses', 'slicko_user', 'slicko_sizes'];

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => read('slicko_cart', []));
  const [wishlist, setWishlist] = useState(() => read('slicko_wishlist', []));
  const [orders, setOrders] = useState(() => read('slicko_orders', []));
  const [user, setUser] = useState(() => read('slicko_user', null));
  const [addresses, setAddresses] = useState(() => read('slicko_addresses', []));
  const [payments, setPayments] = useState(() => read('slicko_payments', []));
  const [following, setFollowing] = useState(() => read('slicko_following', []));
  const [readNotes, setReadNotes] = useState(() => read('slicko_read_notes', []));
  const [notice, setNotice] = useState('');
  // Every new visit opens in light mode. A toggle during the session is remembered until the tab closes.
  const [settings, setSettings] = useState(() => {
    let sessionDark = false;
    try { sessionDark = sessionStorage.getItem('slicko_theme_session') === 'dark'; } catch { /* storage blocked */ }
    return { ...read('slicko_settings', { notifications: true, language: 'English' }), dark: sessionDark };
  });
  const [coupon, setCoupon] = useState('');
  const navigate = useNavigate(); const location = useLocation();
  const pending = useRef(null); // action the visitor tried before signing in
  const noticeTimer = useRef(null);
  const sizes = useRef(read('slicko_sizes', {})); // size picked per product (the backend cart has no variants)

  const persist = (key, value, setter) => { setter(value); write(key, value); };
  const notify = useCallback(message => {
    setNotice(message);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(''), 4200);
  }, []);

  useEffect(() => { document.body.classList.toggle('dark-mode', !!settings.dark); try { sessionStorage.setItem('slicko_theme_session', settings.dark ? 'dark' : 'light'); } catch { /* storage blocked */ } }, [settings.dark]);

  // ---- Server → UI sync ----------------------------------------------------
  const withSizes = line => ({ ...line, selectedSize: sizes.current[line.id] || line.selectedSize || '' });
  const refreshCart = useCallback(async () => { const list = (await cartApi.get()).map(withSizes); persist('slicko_cart', list, setCart); return list; }, []); // eslint-disable-line
  const refreshWishlist = useCallback(async () => { const list = await wishApi.get(); persist('slicko_wishlist', list, setWishlist); return list; }, []);
  const refreshOrders = useCallback(async () => { const list = await ordersApi.mine(); persist('slicko_orders', list, setOrders); return list; }, []);
  const refreshAddresses = useCallback(async () => { const list = await account.addresses(); persist('slicko_addresses', list, setAddresses); return list; }, []);
  const hydrate = useCallback(async () => {
    const results = await Promise.allSettled([refreshCart(), refreshWishlist(), refreshOrders(), refreshAddresses()]);
    const failed = results.find(r => r.status === 'rejected');
    if (failed && failed.reason?.status === 0) notify(failed.reason.message);
  }, [refreshCart, refreshWishlist, refreshOrders, refreshAddresses, notify]);

  const clearAccountData = useCallback(() => {
    ACCOUNT_KEYS.forEach(k => { try { localStorage.removeItem(k); } catch { /* blocked */ } });
    tokenStore.clear(); sizes.current = {};
    setUser(null); setCart([]); setWishlist([]); setOrders([]); setAddresses([]); setCoupon('');
  }, []);

  // Token rejected and refresh failed → sign the shopper out.
  useEffect(() => {
    setUnauthorizedHandler(() => { clearAccountData(); notify('Your session has expired. Please sign in again.'); });
  }, [clearAccountData, notify]);

  // Restore the session from the backend; drop data left over from the old browser-only demo.
  useEffect(() => {
    if (!tokenStore.get()) { clearAccountData(); return; }
    auth.me().then(me => saveUser({ ...read('slicko_user', {}), ...me })).catch(e => { if (e.status === 401) clearAccountData(); else notify(e.message); });
  }, []); // eslint-disable-line
  useEffect(() => { if (user?.id) hydrate(); }, [user?.id, hydrate]);

  // Guests are sent to sign up; the action is replayed once they are signed in.
  const needLogin = (type, product, quantity) => {
    if (user) return false;
    pending.current = { type, product, quantity };
    navigate('/login', { state: { from: location.pathname + location.search, mode: 'signup', reason: type === 'wishlist' ? 'Create an account to save items to your wishlist.' : 'Create an account to add items to your bag.' } });
    return true;
  };

  // ---- Cart: optimistic UI + POST /cart/items, PATCH/DELETE /cart/items/:productId ----
  const rollback = useCallback(async (error, redo) => {
    notify(error.message || 'Something went wrong.');
    try { await redo(); } catch { /* keep optimistic state if the server is unreachable */ }
  }, [notify]);

  const addToCart = (product, quantity = 1) => {
    if (needLogin('cart', product, quantity)) return false;
    if (product.selectedSize) { sizes.current = { ...sizes.current, [product.id]: product.selectedSize }; write('slicko_sizes', sizes.current); }
    const next = cart.map(i => ({ ...i }));
    const found = next.find(item => lineKey(item) === lineKey(product));
    if (found) { found.quantity += quantity; found.selectedSize = product.selectedSize || found.selectedSize; } else next.push({ ...product, quantity });
    persist('slicko_cart', next, setCart);
    cartApi.add(product.id, quantity).then(refreshCart).catch(e => rollback(e, refreshCart));
    return true;
  };
  const updateQuantity = (item, quantity) => {
    const k = lineKey(item);
    persist('slicko_cart', quantity <= 0 ? cart.filter(i => lineKey(i) !== k) : cart.map(i => lineKey(i) === k ? { ...i, quantity } : i), setCart);
    (quantity <= 0 ? cartApi.remove(item.id) : cartApi.update(item.id, quantity)).then(refreshCart).catch(e => rollback(e, refreshCart));
  };
  const removeFromCart = item => updateQuantity(item, 0);
  const clearCart = () => {
    persist('slicko_cart', [], setCart);
    cartApi.clear().catch(e => rollback(e, refreshCart));
  };

  // ---- Wishlist: POST /wishlist/items, DELETE /wishlist/items/:productId ----
  const toggleWishlist = product => {
    if (needLogin('wishlist', product)) return false;
    const exists = wishlist.some(i => i.id === product.id);
    persist('slicko_wishlist', exists ? wishlist.filter(i => i.id !== product.id) : [...wishlist, product], setWishlist);
    (exists ? wishApi.remove(product.id) : wishApi.add(product.id)).then(refreshWishlist).catch(e => rollback(e, refreshWishlist));
    return true;
  };

  // Demo checkout (no backend): keep the order in this browser only.
  const addOrder = order => persist('slicko_orders', [order, ...orders], setOrders);
  const updateOrder = (id, patch) => persist('slicko_orders', orders.map(o => o.id === id ? { ...o, ...patch } : o), setOrders);
  const saveUser = value => persist('slicko_user', value, setUser);

  // ---- Addresses: POST /users/me/addresses (+ PATCH / DELETE) ----
  // Resolves to the saved address (with its server id) or null if the server rejected it.
  // With no backend connected, addresses are kept in this browser only.
  const localMode = !API_BASE;
  const keepLocal = list => {
    const fixed = list.some(a => a.isDefault) ? list : list.map((a, i) => ({ ...a, isDefault: i === 0 }));
    persist('slicko_addresses', fixed, setAddresses);
    return fixed;
  };
  const saveAddress = async address => {
    if (localMode) {
      const saved = { ...address, id: address.id || uid() };
      const others = addresses.filter(a => a.id !== saved.id).map(a => (saved.isDefault ? { ...a, isDefault: false } : a));
      const list = keepLocal(addresses.some(a => a.id === saved.id) ? addresses.map(a => (a.id === saved.id ? saved : (saved.isDefault ? { ...a, isDefault: false } : a))) : [...others, saved]);
      return list.find(a => a.id === saved.id);
    }
    try {
      let saved = null;
      if (address.id && isBackendId(address.id)) await account.updateAddress(address.id, address);
      else saved = await account.addAddress(address);
      const list = await refreshAddresses();
      return saved?.id ? list.find(a => a.id === saved.id) || saved : address.id ? list.find(a => a.id === address.id) || address : list[list.length - 1] || null;
    } catch (e) { notify(e.message); return null; }
  };
  const deleteAddress = async id => {
    if (localMode) { keepLocal(addresses.filter(a => a.id !== id)); return; }
    try { await account.deleteAddress(id); await refreshAddresses(); } catch (e) { notify(e.message); }
  };
  const setDefaultAddress = async id => {
    const target = addresses.find(a => a.id === id); if (!target) return;
    if (localMode) { keepLocal(addresses.map(a => ({ ...a, isDefault: a.id === id }))); return; }
    try { await account.updateAddress(id, { ...target, isDefault: true }); await refreshAddresses(); } catch (e) { notify(e.message); }
  };

  const addPayment = method => persist('slicko_payments', [...payments, { ...method, id: uid() }], setPayments);
  const removePayment = id => persist('slicko_payments', payments.filter(p => p.id !== id), setPayments);
  const toggleFollow = id => persist('slicko_following', following.includes(id) ? following.filter(x => x !== id) : [...following, id], setFollowing);
  const markRead = ids => persist('slicko_read_notes', [...new Set([...readNotes, ...ids])], setReadNotes);
  const updateSettings = patch => persist('slicko_settings', { ...settings, ...patch }, setSettings);

  // ---- Session: POST /auth/register, /auth/login, /auth/logout, /auth/logout-all, /users/me/password ----
  const signIn = async (mode, fields) => {
    const u = await (mode === 'signup' ? auth.register(fields) : auth.login(fields));
    saveUser(u);
    return u;
  };
  const logout = async () => { await auth.logout(); clearAccountData(); };
  const logoutAll = async () => { try { await auth.logoutAll(); } finally { clearAccountData(); } };
  const changePassword = fields => account.changePassword(fields);

  useEffect(() => {
    if (!user || !pending.current) return;
    const { type, product, quantity } = pending.current; pending.current = null;
    if (type === 'cart') addToCart(product, quantity); else if (!wishlist.some(i => i.id === product.id)) toggleWishlist(product);
  }, [user]);

  const value = useMemo(() => ({
    cart, wishlist, orders, user, addresses, payments, following, readNotes, settings, coupon, setCoupon, notice, notify,
    addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist, addOrder, updateOrder, saveUser, signIn, logout, logoutAll, changePassword,
    saveAddress, deleteAddress, setDefaultAddress, addPayment, removePayment, toggleFollow, markRead, updateSettings,
    refreshCart, refreshOrders, refreshAddresses,
  }), [cart, wishlist, orders, user, addresses, payments, following, readNotes, settings, coupon, notice]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore = () => useContext(StoreContext);
