import { Heart } from 'phosphor-react-native';
import { usePathname } from 'expo-router';
import type { GestureResponderEvent } from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { wishlistStore } from '../../store/persistedSet';
import { brand } from '../../theme/colors';

/** Where the person last touched the screen. A new wishlist item flies from there (it is the heart they just tapped). */
let lastTouch = { x: 0, y: 0, at: 0 };
export const noteTouch = (e: GestureResponderEvent) => {
  const n = e.nativeEvent;
  const pt = n.touches?.[0] ?? n; // web gives the point on `touches[0]`; native gives it on both
  const x = pt.pageX ?? (pt as unknown as { clientX?: number }).clientX;
  const y = pt.pageY ?? (pt as unknown as { clientY?: number }).clientY;
  if (typeof x === 'number' && typeof y === 'number') lastTouch = { x, y, at: Date.now() };
};

const FLY_MS = 720;
const TRAIL = [0, 0.07, 0.14, 0.21];

type Fly = { key: number; x0: number; y0: number; x1: number; y1: number; count: number };

/** One heart (plus a short comet trail) travelling along an arc from the tapped heart to the header heart. */
function Heart1({ lag, t, f }: { lag: number; t: SharedValue<number>; f: Fly }) {
  const style = useAnimatedStyle(() => {
    const u = Math.min(1, Math.max(0, t.value - lag));
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; // ease in-out
    const cx = (f.x0 + f.x1) / 2;
    const cy = Math.min(f.y0, f.y1) - 150;
    const x = (1 - e) * (1 - e) * f.x0 + 2 * (1 - e) * e * cx + e * e * f.x1;
    const y = (1 - e) * (1 - e) * f.y0 + 2 * (1 - e) * e * cy + e * e * f.y1;
    const head = lag === 0;
    return {
      opacity: u <= 0 ? 0 : head ? 1 : interpolate(lag, [0.07, 0.21], [0.5, 0.2]) * (u >= 1 ? 0 : 1),
      transform: [{ translateX: x - 14 }, { translateY: y - 14 }, { scale: (head ? 1.25 : 1 - lag * 2) * (1 - e * 0.45) + 0.2 }],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.heart, style]}>
      <Heart size={28} weight="fill" color={brand.gradientPink} />
    </Animated.View>
  );
}

/** Ring + "+1" count that pop on the header heart when the flying heart lands. */
function Landing({ f }: { f: Fly }) {
  const ring = useSharedValue(0);
  const badge = useSharedValue(0);
  useEffect(() => {
    ring.value = withDelay(FLY_MS - 40, withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }));
    badge.value = withDelay(FLY_MS - 40, withSequence(withSpring(1, { damping: 7, stiffness: 260 }), withDelay(650, withTiming(0, { duration: 220 }))));
  }, [ring, badge]);
  const r = useAnimatedStyle(() => ({ opacity: ring.value === 0 ? 0 : 0.7 * (1 - ring.value), transform: [{ scale: 0.5 + ring.value * 1.8 }] }));
  const b = useAnimatedStyle(() => ({ opacity: badge.value, transform: [{ scale: badge.value }] }));
  return (
    <>
      <Animated.View pointerEvents="none" style={[styles.ring, { left: f.x1 - 24, top: f.y1 - 24 }, r]} />
      <Animated.View pointerEvents="none" style={[styles.badge, { left: f.x1 + 6, top: f.y1 - 24 }, b]}>
        <Text style={styles.badgeText}>{f.count > 99 ? '99+' : f.count}</Text>
      </Animated.View>
    </>
  );
}

function FlyOnce({ f, onEnd }: { f: Fly; onEnd: (key: number) => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1 + TRAIL[TRAIL.length - 1], { duration: FLY_MS * (1 + TRAIL[TRAIL.length - 1]), easing: Easing.linear }, (done) => {
      if (done) runOnJS(onEnd)(f.key);
    });
  }, [t, f.key, onEnd]);
  return (
    <>
      {TRAIL.slice().reverse().map((lag) => <Heart1 key={lag} lag={lag} t={t} f={f} />)}
      <Landing f={f} />
    </>
  );
}

/**
 * Mounted once in the tabs layout. When a product is added to the wishlist, a heart flies from the heart
 * that was tapped to the wishlist icon in the header, which pops a ring and the new count.
 * It stays quiet on the wishlist page itself, where adding happens through Undo.
 */
export function WishlistFly() {
  const { items, hydrated } = wishlistStore.use();
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const [flies, setFlies] = useState<Fly[]>([]);
  const prev = useRef<number | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    if (!hydrated) return;
    const before = prev.current;
    prev.current = items.length;
    if (before === null || items.length <= before) return;
    if (pathname.startsWith('/wishlist')) return;
    if (Date.now() - lastTouch.at > 900) return; // not caused by a tap on a heart
    // The header heart: header host top = safe top + 6, glass padding 6, logo row 42 high; icons are 40 wide with a 6 gap, 12 + 16 from the right edge.
    const x1 = width - 12 - 16 - 40 - 6 - 20;
    const y1 = top + 6 + 6 + 21;
    setFlies((l) => [...l, { key: ++seq.current, x0: lastTouch.x, y0: lastTouch.y, x1, y1, count: items.length }]);
  }, [items.length, hydrated, pathname, top, width]);

  const end = useRef((key: number) => setFlies((l) => l.filter((x) => x.key !== key))).current;
  if (!flies.length) return null;
  return (
    <View pointerEvents="none" style={styles.layer}>
      {flies.map((f) => <FlyOnce key={f.key} f={f} onEnd={end} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, zIndex: 100, elevation: 100 },
  heart: { position: 'absolute', left: 0, top: 0, width: 28, height: 28 },
  ring: { position: 'absolute', width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: brand.gradientPink },
  badge: { position: 'absolute', minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: brand.gradientPink, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
});
