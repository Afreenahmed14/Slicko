import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cancelAnimation, Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { MAX_PRODUCTS, S1, holoTiming } from '../components/cart/holoMath';
import type { CartItem } from '../types/cart';

/** Ignore a second trigger this soon after the first (double taps / rapid tab flicking). */
const REPEAT_GUARD_MS = 1200;
/** The overlay can never outlive this, whatever happens to loading. */
const FAILSAFE_MS = 4500;

type Info = {
  /** Cart data (or a definitive error) is available. */
  ready: boolean;
  /** The customer's real cart lines, flattened across sellers. */
  items: CartItem[];
};

/**
 * Drives the holographic Cart entry.
 *
 * Triggers ONLY on navigation focus (fresh entry and every later re-entry). Quantity changes,
 * removals, coupons, totals and background refreshes never call `start`, so they never replay it.
 *
 * - Overlay mode: the real Cart page is laid out underneath from frame 0 (`reveal` = 1); the
 *   overlay's scrim simply dissolves at the end, so there is no second loading screen and no reload.
 * - If cart data isn't ready yet, the timeline holds after Stage 1 (scrim + beam) until it is.
 * - Empty cart (known): no overlay, a light 280 ms fade. Found empty mid-hold: overlay dissolves quickly.
 * - Reduced motion: no overlay, 250 ms fade.
 * - Leaving the screen mid-animation cancels cleanly and leaves the page fully visible.
 */
export function useCartEntrance(info: Info) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  const reveal = useSharedValue(1);
  const dismiss = useSharedValue(0);
  const [holoItems, setHoloItems] = useState<CartItem[]>([]);
  const [running, setRunning] = useState(false);

  const infoRef = useRef(info);
  const reducedRef = useRef(reduced);
  const runningRef = useRef(false);
  const continued = useRef(false);
  const startedAt = useRef(0);
  const lastStart = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const finish = useCallback(() => {
    clearTimers();
    runningRef.current = false;
    setRunning(false);
    setHoloItems([]);
  }, []);

  const dismissQuickly = useCallback(() => {
    dismiss.value = withTiming(1, { duration: 240 });
    timers.current.push(setTimeout(finish, 280));
  }, [dismiss, finish]);

  /** Called when data is ready (at start, or later while holding after Stage 1). Runs once. */
  const proceed = useCallback(() => {
    if (!runningRef.current || continued.current || !infoRef.current.ready) return;
    continued.current = true;
    const list = infoRef.current.items.slice(0, MAX_PRODUCTS);
    if (list.length === 0) return dismissQuickly(); // empty cart: lightweight exit, no hologram
    setHoloItems(list);
    const { total } = holoTiming(list.length);
    const from = Math.min(S1, Date.now() - startedAt.current);
    t.value = withTiming(total, { duration: Math.max(200, total - from), easing: Easing.linear });
    timers.current.push(setTimeout(finish, Math.max(200, total - from) + 60));
  }, [t, finish, dismissQuickly]);

  // Keep the latest cart info for the worklets/timers WITHOUT restarting anything.
  useEffect(() => {
    infoRef.current = info;
    proceed();
  }, [info, proceed]);
  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const start = useCallback(() => {
    if (runningRef.current) return; // duplicate trigger while playing
    const now = Date.now();
    if (lastStart.current !== 0 && now - lastStart.current < REPEAT_GUARD_MS) {
      reveal.value = 1;
      return;
    }
    lastStart.current = now;
    const { ready, items } = infoRef.current;

    if (reducedRef.current || (ready && items.length === 0)) {
      // reduced motion, or a known-empty cart: quick fade of the page itself
      reveal.value = 0;
      reveal.value = withTiming(1, { duration: reducedRef.current ? 250 : 280, easing: Easing.out(Easing.cubic) });
      return;
    }

    runningRef.current = true;
    continued.current = false;
    startedAt.current = now;
    reveal.value = 1; // the real page is already in place beneath the scrim
    dismiss.value = 0;
    t.value = 0;
    setRunning(true);
    t.value = withTiming(S1, { duration: S1, easing: Easing.linear }); // Stage 1; holds here until data is ready
    timers.current.push(setTimeout(dismissQuickly, FAILSAFE_MS));
    proceed();
  }, [t, reveal, dismiss, proceed, dismissQuickly]);

  useFocusEffect(
    useCallback(() => {
      start();
      return () => {
        if (runningRef.current) {
          cancelAnimation(t);
          cancelAnimation(dismiss);
          dismiss.value = 1;
          finish();
        }
        reveal.value = 1;
      };
    }, [start, t, dismiss, reveal, finish]),
  );

  return { t, reveal, dismiss, holoItems, running };
}
