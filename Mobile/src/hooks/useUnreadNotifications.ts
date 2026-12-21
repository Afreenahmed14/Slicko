import { useEffect } from 'react';
import { AppState } from 'react-native';

import { getUnreadNotificationCount } from '../services/notifications';
import { createStore } from '../store/createStore';

const store = createStore({ count: 0 });
let consumers = 0;
let timer: ReturnType<typeof setInterval> | null = null;

async function refresh() {
  try {
    store.set({ count: await getUnreadNotificationCount() });
  } catch {
    /* keep the last known count; an indicator must never flicker on a network blip */
  }
}

/** Unread count for the header bell: fetched on mount, on app foreground, and every 60 s while visible. */
export function useUnreadNotifications() {
  const { count } = store.use();
  useEffect(() => {
    consumers++;
    refresh();
    if (!timer) timer = setInterval(refresh, 60000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => {
      sub.remove();
      if (--consumers === 0 && timer) {
        clearInterval(timer);
        timer = null;
      }
    };
  }, []);
  return count;
}
