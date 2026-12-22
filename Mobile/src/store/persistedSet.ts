import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/** Small persisted string-set store (wishlist, saved inspiration, notify-me, recently viewed…). */
export function createPersistedSet(key: string, opts: { ordered?: boolean; max?: number } = {}) {
  let items: string[] = [];
  let hydrated = false;
  const listeners = new Set<() => void>();
  const emit = () => {
    snapshot = { items, hydrated };
    listeners.forEach((l) => l());
  };
  let snapshot = { items, hydrated };
  const persist = () => AsyncStorage.setItem(key, JSON.stringify(items)).catch(() => {});

  AsyncStorage.getItem(key)
    .then((v) => {
      if (v) {
        try {
          const arr = JSON.parse(v);
          if (Array.isArray(arr)) items = Array.from(new Set([...items, ...arr.filter((x) => typeof x === 'string')]));
        } catch {}
      }
    })
    .finally(() => {
      hydrated = true;
      emit();
    });

  const api = {
    has: (id: string) => items.includes(id),
    toggle(id: string) {
      items = items.includes(id) ? items.filter((x) => x !== id) : [id, ...items];
      emit();
      persist();
    },
    /** Move/insert to front (most-recent first). */
    touch(id: string) {
      items = [id, ...items.filter((x) => x !== id)].slice(0, opts.max ?? 50);
      emit();
      persist();
    },
    remove(id: string) {
      items = items.filter((x) => x !== id);
      emit();
      persist();
    },
    clear() {
      items = [];
      emit();
      persist();
    },
    use() {
      return useSyncExternalStore(
        (cb) => {
          listeners.add(cb);
          return () => listeners.delete(cb);
        },
        () => snapshot,
        () => snapshot,
      );
    },
  };
  return api;
}

export const sharedStore = createPersistedSet('slicko.shared', { ordered: true });
export const wishlistStore = createPersistedSet('slicko.wishlist');
export const savedInspirationStore = createPersistedSet('slicko.savedInspiration');
export const notifyMeStore = createPersistedSet('slicko.notifyMe');
export const recentlyViewedStore = createPersistedSet('slicko.recentlyViewed', { ordered: true, max: 20 });
