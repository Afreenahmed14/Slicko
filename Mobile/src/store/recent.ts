import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { Product } from '../types/home';

/** Recently viewed products (snapshot so cards render offline). Device-local; account sync is a backend task. */
const KEY = 'slicko.recentProducts';
let items: Product[] = [];
const ls = new Set<() => void>();
const commit = (n: Product[]) => {
  items = n;
  ls.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
};
AsyncStorage.getItem(KEY)
  .then((v) => {
    if (v) {
      try {
        const arr = JSON.parse(v) as Product[];
        items = [...items, ...arr.filter((a) => !items.some((i) => i.id === a.id))];
        ls.forEach((l) => l());
      } catch {}
    }
  })
  .catch(() => {});

export const rememberViewed = (p: Product) => commit([p, ...items.filter((i) => i.id !== p.id)].slice(0, 12));
export const forgetViewed = (id: string) => commit(items.filter((i) => i.id !== id));
export const clearViewed = () => commit([]);
export const useRecentlyViewed = () =>
  useSyncExternalStore(
    (cb) => {
      ls.add(cb);
      return () => ls.delete(cb);
    },
    () => items,
    () => items,
  );
