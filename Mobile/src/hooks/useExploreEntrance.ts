import { useFocusEffect } from 'expo-router';
import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { cancelAnimation, Easing, SharedValue, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { ENTRANCE_MS } from '../components/explore/entranceMath';

/** 0 → 1 once the page is revealed; sections read it to fade/slide in (Phase 5). */
export const RevealContext = createContext<SharedValue<number> | null>(null);

const REPEAT_GUARD_MS = 1200;

/**
 * Plays the opening animation each time the Explore tab gains focus.
 *  - never restarts because of re-renders (stable callback, state lives in refs)
 *  - ignores re-entry while already playing, and skips the replay if the user
 *    bounces back within REPEAT_GUARD_MS (rapid tab switching)
 *  - cancelled cleanly on blur; a failsafe timer guarantees it can never block the UI
 *  - respects the OS reduced-motion setting (simple fade instead)
 */
export function useExploreEntrance() {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  const reveal = useSharedValue(0);
  const [running, setRunning] = useState(false);
  const runningRef = useRef(false);
  const lastStart = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedRef = useRef(reduced);
  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const stop = useCallback(
    (revealMs: number) => {
      clear();
      cancelAnimation(t);
      cancelAnimation(reveal);
      runningRef.current = false;
      setRunning(false);
      reveal.value = withTiming(1, { duration: revealMs, easing: Easing.out(Easing.cubic) });
    },
    [t, reveal],
  );

  const start = useCallback(() => {
    if (runningRef.current) return; // already playing
    const now = Date.now();
    const rapid = now - lastStart.current < REPEAT_GUARD_MS;
    lastStart.current = now;

    if (reducedRef.current || rapid) {
      cancelAnimation(reveal);
      reveal.value = reducedRef.current ? 0 : 1;
      if (reducedRef.current) reveal.value = withTiming(1, { duration: 300 });
      return;
    }
    runningRef.current = true;
    setRunning(true);
    t.value = 0;
    reveal.value = 0;
    t.value = withTiming(ENTRANCE_MS, { duration: ENTRANCE_MS, easing: Easing.linear });
    reveal.value = withDelay(1900, withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) }));
    timer.current = setTimeout(() => {
      runningRef.current = false;
      setRunning(false);
      clear();
    }, ENTRANCE_MS + 60); // failsafe: overlay always unmounts
  }, [t, reveal]);

  useFocusEffect(
    useCallback(() => {
      start();
      return () => {
        if (runningRef.current) stop(0); // left mid-animation: leave content visible for next time
      };
    }, [start, stop]),
  );

  const skip = useCallback(() => stop(250), [stop]);
  return { t, reveal, running, skip };
}
