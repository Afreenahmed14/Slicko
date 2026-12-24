import { Heart } from 'phosphor-react-native';
import { useNavigation } from 'expo-router';
import { ComponentRef, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { brand } from '../../theme/colors';
import { clamp01 } from '../explore/entranceMath';

type Point = { x: number; y: number };
type Target = { measure: () => Promise<Point | null>; pulse: () => void };

/** The wishlist icon(s) currently on screen. The newest focused one is where hearts fly to. */
const targets: Target[] = [];

/** True while the screen this component lives in is focused. Outside any screen (e.g. a shared layout) it stays true. */
function useScreenFocused(): boolean {
  let nav = null as { isFocused: () => boolean; addListener: (e: 'focus' | 'blur', cb: () => void) => () => void } | null;
  try {
    nav = useNavigation() as unknown as typeof nav;
  } catch {
    nav = null;
  }
  const [focused, setFocused] = useState(true);
  useEffect(() => {
    if (!nav?.addListener) return;
    setFocused(nav.isFocused());
    const off1 = nav.addListener('focus', () => setFocused(true));
    const off2 = nav.addListener('blur', () => setFocused(false));
    return () => {
      off1();
      off2();
    };
  }, [nav]);
  return focused;
}

/**
 * Wrap the wishlist icon in a header with this. It tells the flying heart where to land (window
 * coordinates) and gives the icon a little "catch" bounce when the heart arrives. Only a focused
 * screen's icon counts, so a header hidden behind another screen is never used.
 */
export function WishlistTarget({ children }: { children: ReactNode }) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const s = useSharedValue(1);
  const plus = useSharedValue(0);
  const focused = useScreenFocused();
  useEffect(() => {
    if (!focused) return;
    const target: Target = {
      measure: () => new Promise((res) => (ref.current ? ref.current.measureInWindow((x, y, w, h) => res(w || h ? { x: x + w / 2, y: y + h / 2 } : null)) : res(null))),
      pulse: () => {
        s.value = withSequence(withSpring(1.4, { damping: 5, stiffness: 520 }), withSpring(0.9, { damping: 7 }), withSpring(1, { damping: 10 }));
        plus.value = 0;
        plus.value = withSequence(withTiming(1, { duration: 260 }), withDelay(650, withTiming(2, { duration: 300 })));
      },
    };
    targets.push(target);
    return () => {
      const i = targets.indexOf(target);
      if (i >= 0) targets.splice(i, 1);
    };
  }, [focused, s, plus]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  // "+1" floats up off the icon when a heart lands (0 hidden → 1 shown → 2 faded out)
  const badge = useAnimatedStyle(() => ({
    opacity: plus.value <= 1 ? plus.value : 2 - plus.value,
    transform: [{ translateY: plus.value <= 1 ? 6 - plus.value * 8 : -2 - (plus.value - 1) * 8 }, { scale: 0.7 + Math.min(plus.value, 1) * 0.3 }],
  }));
  return (
    <Animated.View ref={ref} collapsable={false} style={anim}>
      {children}
      <Animated.View pointerEvents="none" style={[styles.plus, badge]}>
        <Text style={styles.plusText}>+1</Text>
      </Animated.View>
    </Animated.View>
  );
}

const DURATION = 820;
const BIG_DURATION = 1150;
/** Ghost hearts left behind the flying heart: older ones are bigger and fainter (like Myntra's heart trail). */
const TRAIL = [0.05, 0.1, 0.15, 0.2, 0.26];

/**
 * Add-to-wishlist flight: a heart pops off the button, rushes along an arc (leaving a glowing trail) into the
 * wishlist icon, which bounces as it catches it. With no wishlist icon on screen (e.g. product page) the heart
 * rises and bursts in place instead.
 */
function FlyingHeart({ from, to, big, onDone }: { from: Point; to: Point; big?: boolean; onDone: () => void }) {
  const { width: W, height: H } = useWindowDimensions();
  const p = useSharedValue(0);
  const root = useRef<ComponentRef<typeof View>>(null);
  const dur = big ? BIG_DURATION : DURATION;
  // `lead` = share of the animation spent popping in place (big hearts hold at the photo for a moment first)
  const lead = big ? 0.3 : 0.12;
  const span = 0.92 - lead;
  const [origin, setOrigin] = useState<Point | null>(null);

  // The modal's own top-left in window coordinates, so we never depend on status-bar handling differences.
  const measure = () => root.current?.measureInWindow((x, y) => setOrigin({ x, y }));

  useEffect(() => {
    if (!origin) return;
    p.value = withTiming(1, { duration: dur, easing: Easing.linear });
    const t = setTimeout(onDone, dur + 60);
    return () => {
      clearTimeout(t);
      cancelAnimation(p);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [origin]);

  const ox = origin?.x ?? 0;
  const oy = origin?.y ?? 0;
  const x0 = from.x - ox;
  const y0 = from.y - oy;
  const x2 = to.x - ox;
  const y2 = to.y - oy;
  const x1 = (x0 + x2) / 2 - 50;
  const y1 = Math.min(y0, y2) - 110;
  const S = big ? 56 : 30;

  const at = (t: number) => {
    'worklet';
    const u = 1 - t;
    return { x: u * u * x0 + 2 * u * t * x1 + t * t * x2, y: u * u * y0 + 2 * u * t * y1 + t * t * y2 };
  };
  const ease = (v: number) => {
    'worklet';
    const c = clamp01(v);
    return c * c * (3 - 2 * c);
  };

  const heart = useAnimatedStyle(() => {
    const t = ease((p.value - lead) / span);
    const q = at(t);
    const pop = big ? (p.value < lead ? 0.2 + 1.1 * ease(p.value / lead) : 1.3) : p.value < lead ? 1 + 0.5 * Math.sin((p.value / lead) * Math.PI) : 1;
    const scale = pop * (1 - (big ? 0.7 : 0.45) * t);
    return {
      opacity: p.value < 0.02 ? 0 : 1 - clamp01((p.value - 0.9) / 0.1),
      transform: [{ translateX: q.x - S / 2 }, { translateY: q.y - S / 2 }, { rotate: `${Math.sin(t * Math.PI * 2) * 18}deg` }, { scale }],
    };
  });
  // Rings: one where the heart leaves, one where it lands.
  const ringA = useAnimatedStyle(() => {
    const k = clamp01(p.value / (lead + 0.16));
    return { opacity: 0.7 * (1 - k) * (p.value < lead + 0.18 ? 1 : 0), transform: [{ translateX: x0 - 22 }, { translateY: y0 - 22 }, { scale: 0.4 + k * 1.2 }] };
  });
  const ringB = useAnimatedStyle(() => {
    const k = clamp01((p.value - 0.86) / 0.14);
    return { opacity: 0.8 * (1 - k) * (p.value > 0.86 ? 1 : 0), transform: [{ translateX: x2 - 22 }, { translateY: y2 - 22 }, { scale: 0.5 + k * 1.5 }] };
  });

  return (
    <Modal transparent animationType="none" statusBarTranslucent onRequestClose={onDone}>
      <View ref={root} collapsable={false} onLayout={measure} pointerEvents="none" style={{ width: W, height: H }}>
        {origin ? (
          <>
            <Animated.View style={[styles.ring, ringA]} />
            {TRAIL.map((lag, i) => (
              <TrailDot key={i} lag={lag} i={i} p={p} at={at} ease={ease} lead={lead} span={span} />
            ))}
            <Animated.View style={[styles.abs, { width: S, height: S }, heart]}>
              <Heart size={S} weight="fill" color={brand.gradientPink} />
            </Animated.View>
            <Animated.View style={[styles.ring, ringB]} />
          </>
        ) : null}
      </View>
    </Modal>
  );
}

function TrailDot({ lag, i, p, at, ease, lead, span }: { lag: number; i: number; p: { value: number }; at: (t: number) => { x: number; y: number }; ease: (v: number) => number; lead: number; span: number }) {
  const size = 12 + i * 4;
  const style = useAnimatedStyle(() => {
    const t = ease((p.value - lead - lag) / span);
    const q = at(t);
    return { opacity: (p.value > lead + 0.02 + lag && p.value < 0.92 ? 0.6 : 0) * (1 - i / 5.5), transform: [{ translateX: q.x - size / 2 }, { translateY: q.y - size / 2 }] };
  });
  return (
    <Animated.View style={[styles.abs, { width: size, height: size }, style]}>
      <Heart size={size} weight="fill" color={brand.gradientPink} />
    </Animated.View>
  );
}

/**
 * Attach `sourceRef` to whatever the heart should leave from, call `play()` when something is ADDED,
 * and render `layer` anywhere in the same component. Respects reduced motion (does nothing).
 */
export function useWishlistFlight() {
  const sourceRef = useRef<ComponentRef<typeof View>>(null);
  const reduced = useReducedMotion();
  const [flight, setFlight] = useState<{ from: Point; to: Point; big?: boolean } | null>(null);
  const busy = useRef(false);

  const play = useCallback(async (opts?: { from?: Point; big?: boolean }) => {
    if (reduced || busy.current || (!opts?.from && !sourceRef.current)) return;
    busy.current = true;
    const from = opts?.from ?? (await new Promise<Point | null>((res) => sourceRef.current?.measureInWindow((x, y, w, h) => res(w || h ? { x: x + w / 2, y: y + h / 2 } : null))));
    const target = targets[targets.length - 1];
    const to = target ? await target.measure() : null;
    if (!from) {
      busy.current = false;
      return;
    }
    // Tapping the wishlist icon itself: nothing to fly, just let it bounce.
    if (to && Math.hypot(to.x - from.x, to.y - from.y) < 40) {
      target.pulse();
      busy.current = false;
      return;
    }
    const big = !!opts?.big;
    const dest = to ?? { x: from.x, y: from.y - 90 };
    setFlight({ from, to: dest, big });
    if (to) setTimeout(() => target.pulse(), (big ? BIG_DURATION : DURATION) * 0.9);
  }, [reduced]);

  const layer = flight ? (
    <FlyingHeart
      from={flight.from}
      to={flight.to}
      big={flight.big}
      onDone={() => {
        busy.current = false;
        setFlight(null);
      }}
    />
  ) : null;
  return { sourceRef, play, layer };
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
  plus: { position: 'absolute', top: -10, right: -12, backgroundColor: brand.gradientPink, borderRadius: 9, paddingHorizontal: 5, paddingVertical: 1 },
  plusText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  ring: { position: 'absolute', left: 0, top: 0, width: 44, height: 44, borderRadius: 22, borderWidth: 3, borderColor: brand.gradientPink },
});