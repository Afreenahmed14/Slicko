import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/** Saved looks (device-local snapshot so the board renders offline). */
export type SavedLook = { id: string; title: string; imageUrl?: string | null; imageKey?: string; kind?: 'look' | 'reel'; sourceId?: string };
const KEY = 'slicko.moodboard';
let items: SavedLook[] = [];
const ls = new Set<() => void>();
const commit = (n: SavedLook[]) => {
  items = n;
  ls.forEach((l) => l());
  AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
};
AsyncStorage.getItem(KEY)
  .then((v) => {
    if (v) {
      try {
        const a = JSON.parse(v) as SavedLook[];
        items = [...items, ...a.filter((x) => !items.some((i) => i.id === x.id))];
        ls.forEach((l) => l());
      } catch {}
    }
  })
  .catch(() => {});

export const toggleMoodboard = (l: SavedLook) => commit(items.some((i) => i.id === l.id) ? items.filter((i) => i.id !== l.id) : [l, ...items]);
export const useMoodboard = () =>
  useSyncExternalStore(
    (cb) => {
      ls.add(cb);
      return () => ls.delete(cb);
    },
    () => items,
    () => items,
  );
