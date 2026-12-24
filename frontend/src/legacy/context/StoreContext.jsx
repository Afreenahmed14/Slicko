import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const StoreContext = createContext(null);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ } };
const lineKey = item => `${item.id}-${item.selectedSize || ''}`;
const uid = () => Math.random().toString(36).slice(2, 10);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => read('slicko_cart', []));
  const [wishlist, setWishlist] = useState(() => read('slicko_wishlist', []));
  const [orders, setOrders] = useState(() => read('slicko_orders', []));
  const [user, setUser] = useState(() => read('slicko_user', null));
  const [addresses, setAddresses] = useState(() => read('slicko_addresses', []));
  const [payments, setPayments] = useState(() => read('slicko_payments', []));
  const [following, setFollowing] = useState(() => read('slicko_following', []));
  const [readNotes, setReadNotes] = useState(() => read('slicko_read_notes', []));
  const [settings, setSettings] = useState(() => read('slicko_settings', { notifications: true, language: 'English', dark: localStorage.getItem('slicko_theme') === 'dark' }));
  const [coupon, setCoupon] = useState('');

  // Keep shopping data between refreshes on this browser.
  const persist = (key, value, setter) => { setter(value); write(key, value); };

  useEffect(() => { document.body.classList.toggle('dark-mode', !!settings.dark); localStorage.setItem('slicko_theme', settings.dark ? 'dark' : 'light'); }, [settings.dark]);

  const addToCart = (product, quantity = 1) => {
    const next = cart.map(i => ({ ...i }));
    const found = next.find(item => lineKey(item) === lineKey(product));
    if (found) found.quantity += quantity; else next.push({ ...product, quantity });
    persist('slicko_cart', next, setCart);
  };
  const updateQuantity = (item, quantity) => {
    const k = lineKey(item);
    persist('slicko_cart', quantity <= 0 ? cart.filter(i => lineKey(i) !== k) : cart.map(i => lineKey(i) === k ? { ...i, quantity } : i), setCart);
  };
  const removeFromCart = item => updateQuantity(item, 0);
  const toggleWishlist = product => {
    const exists = wishlist.some(i => i.id === product.id);
    persist('slicko_wishlist', exists ? wishlist.filter(i => i.id !== product.id) : [...wishlist, product], setWishlist);
  };
  const placeOrder = order => { persist('slicko_orders', [order, ...orders], setOrders); persist('slicko_cart', [], setCart); setCoupon(''); return order; };
  const updateOrder = (id, patch) => persist('slicko_orders', orders.map(o => o.id === id ? { ...o, ...patch } : o), setOrders);

  const saveUser = value => persist('slicko_user', value, setUser);

  const saveAddress = address => {
    let list = address.id ? addresses.map(a => a.id === address.id ? address : a) : [...addresses, { ...address, id: uid() }];
    if (address.isDefault || list.length === 1) { const id = address.id || list[list.length - 1].id; list = list.map(a => ({ ...a, isDefault: a.id === id })); }
    persist('slicko_addresses', list, setAddresses);
    return list;
  };
  const deleteAddress = id => {
    let list = addresses.filter(a => a.id !== id);
    if (list.length && !list.some(a => a.isDefault)) list = list.map((a, i) => ({ ...a, isDefault: i === 0 }));
    persist('slicko_addresses', list, setAddresses);
  };
  const setDefaultAddress = id => persist('slicko_addresses', addresses.map(a => ({ ...a, isDefault: a.id === id })), setAddresses);

  const addPayment = method => persist('slicko_payments', [...payments, { ...method, id: uid() }], setPayments);
  const removePayment = id => persist('slicko_payments', payments.filter(p => p.id !== id), setPayments);

  const toggleFollow = id => persist('slicko_following', following.includes(id) ? following.filter(x => x !== id) : [...following, id], setFollowing);

  const markRead = ids => persist('slicko_read_notes', [...new Set([...readNotes, ...ids])], setReadNotes);
  const updateSettings = patch => persist('slicko_settings', { ...settings, ...patch }, setSettings);

  const logout = () => { localStorage.removeItem('slicko_token'); saveUser(null); };

  const value = useMemo(() => ({
    cart, wishlist, orders, user, addresses, payments, following, readNotes, settings, coupon, setCoupon,
    addToCart, updateQuantity, removeFromCart, toggleWishlist, placeOrder, updateOrder, saveUser, logout,
    saveAddress, deleteAddress, setDefaultAddress, addPayment, removePayment, toggleFollow, markRead, updateSettings,
  }), [cart, wishlist, orders, user, addresses, payments, following, readNotes, settings, coupon]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore = () => useContext(StoreContext);
