import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { cart as cartApi, wishlist as wishApi } from '../api/services';
import { useAuth } from './AuthContext';
import { DELIVERY_FEE } from '../config';

const Ctx = createContext(null);
export const useShop = () => useContext(Ctx);

// Cart and wishlist live in the backend; this context is only an in-memory mirror.
export function ShopProvider({ children }) {
  const { isAuthed, ready } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [cart, setCart] = useState([]);
  const [cartPricing, setCartPricing] = useState(null);
  const [savedForLater, setSavedForLater] = useState([]);
  const [wish, setWish] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const say = useCallback(m => { setToast(m); setTimeout(() => setToast(''), 2600); }, []);
  const refresh = useCallback(async () => {
    setError('');
    try {
      const [c, w] = await Promise.all([cartApi.get(), wishApi.get()]);
      setCart(Array.isArray(c) ? c : (c?.items || [])); setCartPricing(c?.pricing || null); setSavedForLater(c?.savedForLater || []); setWish(w);
    } catch (e) { setError(e.message); }
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (isAuthed) refresh(); else { setCart([]); setCartPricing(null); setSavedForLater([]); setWish([]); }
  }, [isAuthed, ready, refresh]);

  const needLogin = useCallback(() => { nav('/login', { state: { from: loc.pathname + loc.search } }); return false; }, [nav, loc]);
  const run = async fn => {
    setBusy(true);
    try { await fn(); await refresh(); return true; }
    catch (e) { say(e.message); return false; }
    finally { setBusy(false); }
  };

  const wishIds = useMemo(() => new Set(wish.map(p => p.id)), [wish]);
  const value = useMemo(() => ({
    cart, cartPricing, savedForLater, wish, busy, error, toast, refresh, wishIds,
    cartCount: cart.reduce((n, i) => n + i.quantity, 0),
    wishCount: wish.length,
    subtotal: Number(cartPricing?.payable != null ? cartPricing.payable - (cartPricing.deliveryCharges || 0) : cart.reduce((n, i) => n + i.product.price * i.quantity, 0)),
    delivery: Number(cartPricing?.deliveryCharges ?? 0),
    payable: Number(cartPricing?.payable ?? cart.reduce((n, i) => n + i.product.price * i.quantity, 0)),
    addToCart: async (product, qty = 1, size) => { if (!isAuthed) return needLogin(); const ok = await run(() => cartApi.add(product.id, qty, size)); if (ok) say('Added to cart'); return ok; },
    setQty: (lineId, q) => run(() => q < 1 ? cartApi.remove(lineId) : cartApi.update(lineId, q)),
    removeLine: lineId => run(() => cartApi.remove(lineId)),
    toggleWish: async product => {
      if (!isAuthed) return needLogin();
      return run(() => wishIds.has(product.id) ? wishApi.remove(product.id) : wishApi.add(product.id));
    },
    removeWish: id => run(() => wishApi.remove(id)),
  }), [cart, cartPricing, savedForLater, wish, busy, error, toast, wishIds, isAuthed, refresh]); // eslint-disable-line
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
