import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/** Tiny persisted single-value store (auth session, preferences). Device-local. */
export function createPersistedValue<T extends object>(key: string, initial: T) {
  let value: T = initial;
  let hydrated = false;
  let snapshot = { value, hydrated };
  const listeners = new Set<() => void>();
  const emit = () => {
    snapshot = { value, hydrated };
    listeners.forEach((l) => l());
  };

  AsyncStorage.getItem(key)
    .then((v) => {
      if (v) {
        try {
          value = { ...initial, ...JSON.parse(v) };
        } catch {}
      }
    })
    .catch(() => {})
    .finally(() => {
      hydrated = true;
      emit();
    });

  return {
    get: () => value,
    set(next: T | ((p: T) => T)) {
      value = typeof next === 'function' ? (next as (p: T) => T)(value) : next;
      emit();
      AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
    },
    reset() {
      value = initial;
      emit();
      AsyncStorage.removeItem(key).catch(() => {});
    },
    use: () =>
      useSyncExternalStore(
        (cb) => {
          listeners.add(cb);
          return () => listeners.delete(cb);
        },
        () => snapshot,
        () => snapshot,
      ),
  };
}
