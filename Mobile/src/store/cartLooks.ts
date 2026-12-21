import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/** Minimal persisted cart + saved looks. The Cart tab screen will read this store in a later stage. */
type Cart = Record<string, number>; // productId -> qty
type Look = { id: string; productIds: string[]; total: number; savedAt: number };
type State = { cart: Cart; looks: Look[] };

let state: State = { cart: {}, looks: [] };
const listeners = new Set<() => void>();
const KEY = 'slicko.cartLooks';
const commit = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
};
AsyncStorage.getItem(KEY)
  .then((v) => {
    if (v) {
      try {
        const p = JSON.parse(v) as State;
        state = { cart: { ...p.cart, ...state.cart }, looks: [...state.looks, ...(p.looks ?? [])] };
        listeners.forEach((l) => l());
      } catch {}
    }
  })
  .catch(() => {});

export const addToCart = (ids: string[]) => {
  const cart = { ...state.cart };
  ids.forEach((id) => (cart[id] = (cart[id] ?? 0) + 1));
  commit({ ...state, cart });
};
export const saveLook = (productIds: string[], total: number) =>
  commit({ ...state, looks: [{ id: String(Date.now()), productIds, total, savedAt: Date.now() }, ...state.looks].slice(0, 20) });

export const useCartLooks = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state,
  );
