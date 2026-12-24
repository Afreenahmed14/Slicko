import { LinearGradient } from 'expo-linear-gradient';
import { memo, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
// import { BAG_W, BASE_H, BASE_W, VB_K, WHEELS, WHEEL_R, bagFrame, bagProgress, clamp01, pose } from './cartEntranceMath';
import {
  BAG_W,
  BASE_H,
  BASE_W,
  VB_K,
  WHEELS,
  WHEEL_R,
  bagFrame,
  bagProgress,
  clamp01,
  pose,
} from './cartEntranceMath';
import { BagArt, GroundShadow, TrolleyBack, TrolleyFront, Wheel } from './TrolleyParts';

type Ctx = {
  t: SharedValue<number>;
  reveal: SharedValue<number>;
  /** Content-space Y of the first seller group (where bags land as cards). */
  listTop: SharedValue<number>;
  /** Content-space Y at which the empty-cart trolley rests. */
  emptyAnchor: SharedValue<number>;
  /** How many real cards (first seller, max 3) the bags turn into. */
  count: SharedValue<number>;
  /** 1 when the cart is empty (trolley arrives with no bags). */
  empty: SharedValue<number>;
  W: number;
  H: number;
  S: number;
};

function useTrolleyStyle(c: Ctx) {
  return useAnimatedStyle(() => {
    const e = c.emptyAnchor.value > 0 ? c.empty.value : 0;
    const p = pose(c.t.value, c.W, c.H, c.S, e, c.emptyAnchor.value);
    const handoff = 1 - e * clamp01(c.reveal.value * 2.2); // empty: crossfade into the static empty-cart trolley
    return {
      opacity: p.opacity * handoff,
      transform: [
        { translateX: p.cx - BASE_W / 2 },
        { translateY: p.cy - BASE_H / 2 },
        { perspective: 900 },
        { rotateY: `${p.rotY}deg` },
        { rotateZ: `${p.rotZ}deg` },
        { scale: p.sc },
      ],
    };
  });
}

const Wheels = memo(function Wheels({ c }: { c: Ctx }) {
  const { colors } = useTheme();
  const d = WHEEL_R * 2 * VB_K;
  const style = useAnimatedStyle(() => {
    const p = pose(c.t.value, c.W, c.H, c.S, c.empty.value, c.emptyAnchor.value);
    return { transform: [{ rotate: `${p.wheelDeg}deg` }] };
  });
  return (
    <>
      {WHEELS.map((w) => (
        <Animated.View key={w.x} style={[{ position: 'absolute', left: (w.x - WHEEL_R) * VB_K, top: (w.y - WHEEL_R) * VB_K, width: d, height: d }, style]}>
          <Wheel size={d} tire={colors.textPrimary} ring={colors.card} />
        </Animated.View>
      ))}
    </>
  );
});

const FlyingBag = memo(function FlyingBag({ i, c }: { i: number; c: Ctx }) {
  const { colors } = useTheme();
  const bagPx = (BAG_W * c.S) / 160;

  const box = useAnimatedStyle(() => {
    const f = bagFrame(c.t.value, i, c.W, c.H, c.S, c.empty.value, c.emptyAnchor.value, c.listTop.value, c.count.value, GUTTER);
    return { width: f.w, height: f.h, zIndex: f.z, opacity: f.opacity, transform: [{ translateX: f.cx - f.w / 2 }, { translateY: f.cy - f.h / 2 }, { rotateZ: `${f.rot}deg` }] };
  });
  const art = useAnimatedStyle(() => ({ opacity: 1 - clamp01((bagProgress(c.t.value, i).sizeP - 0.3) / 0.4) }));
  const card = useAnimatedStyle(() => {
    const { sizeP } = bagProgress(c.t.value, i);
    const real = clamp01((c.reveal.value - Math.min(i * 0.1, 0.6)) / 0.4); // dissolves as the real card fades in
    return { opacity: clamp01((sizeP - 0.2) / 0.5) * (1 - real) };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.abs, box]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.center, art]}>
        <BagArt w={bagPx} variant={(i % 3) as 0 | 1 | 2} />
      </Animated.View>
      {/* Skeleton card the bag becomes — a layout placeholder, NOT product data. */}
      <Animated.View style={[StyleSheet.absoluteFill, styles.ph, { backgroundColor: colors.card, borderColor: colors.border }, card]}>
        <LinearGradient colors={[brand.gradientPink + '38', brand.orange + '38']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.phImg} />
        <View style={{ flex: 1, gap: 9, paddingTop: 6 }}>
          <View style={[styles.bar, { width: '38%', backgroundColor: colors.surfaceMuted }]} />
          <View style={[styles.bar, { width: '84%', height: 12, backgroundColor: colors.surfaceMuted }]} />
          <View style={[styles.bar, { width: '55%', backgroundColor: colors.surfaceMuted }]} />
          <View style={[styles.bar, { width: '30%', height: 12, marginTop: 6, backgroundColor: colors.surfaceMuted }]} />
        </View>
      </Animated.View>
    </Animated.View>
  );
});

/**
 * Cart entry (≈1.5 s):
 *  1  0–300   trolley rolls in from the right (ease-out), wheels turn with the distance travelled
 *  2  300–600 it settles with a damped landing bounce; bags sway independently; soft ground shadow
 *  3  600–1000 bags lift out in a stagger and morph into card placeholders at the real card
 *             positions while the trolley shrinks and fades
 *  4  1000–1500 the customer's actual products fade/slide in over those placeholders (CartReveal)
 * Decorative only: `pointerEvents="none"`. Built with Reanimated + SVG layers (no bitmap tricks).
 */
export function CartOpeningAnimation(props: Omit<Ctx, 'W' | 'H' | 'S'>) {
  const { width: W, height: H } = useWindowDimensions();
  const { t, reveal, listTop, emptyAnchor, count, empty } = props;
  const c = useMemo<Ctx>(() => ({ t, reveal, listTop, emptyAnchor, count, empty, W, H, S: Math.min(W * 0.64, 250) }), [t, reveal, listTop, emptyAnchor, count, empty, W, H]);
  const trolleyBack = useTrolleyStyle(c);
  const trolleyFront = useTrolleyStyle(c);
  const shadow = useAnimatedStyle(() => {
    const e = c.emptyAnchor.value > 0 ? c.empty.value : 0;
    const p = pose(c.t.value, c.W, c.H, c.S, e, c.emptyAnchor.value);
    const w0 = BASE_W * 0.82;
    const ground = p.cy + (124 - 65) * VB_K * p.sc;
    const handoff = 1 - e * clamp01(c.reveal.value * 2.2);
    return { opacity: p.opacity * handoff * (1 + p.hop / 40), transform: [{ translateX: p.cx - w0 / 2 }, { translateY: ground - w0 * 0.05 }, { scaleX: p.sc * (1 + p.hop / 90) }, { scaleY: p.sc }] };
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[styles.abs, { width: BASE_W * 0.82, height: BASE_W * 0.082, zIndex: 0 }, shadow]}>
        <GroundShadow width={BASE_W * 0.82} />
      </Animated.View>
      <Animated.View style={[styles.abs, { width: BASE_W, height: BASE_H, zIndex: 1 }, trolleyBack]}>
        <TrolleyBack size={BASE_W} />
      </Animated.View>
      {[0, 1, 2].map((i) => (
        <FlyingBag key={i} i={i} c={c} />
      ))}
      <Animated.View style={[styles.abs, { width: BASE_W, height: BASE_H, zIndex: 4 }, trolleyFront]}>
        <TrolleyFront size={BASE_W} />
        <Wheels c={c} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
  center: { alignItems: 'center', justifyContent: 'center' },
  ph: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth * 2, flexDirection: 'row', gap: 12, padding: 10, overflow: 'hidden' },
  phImg: { width: 92, height: 124, borderRadius: 14 },
  bar: { height: 9, borderRadius: 5 },
});
