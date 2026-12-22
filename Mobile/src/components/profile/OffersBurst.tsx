import { LinearGradient } from 'expo-linear-gradient';
import { Gift, Percent, Tag } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { useEffect, useId } from 'react';
import { Modal, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { brand } from '../../theme/colors';
import { OffersIcon3D } from './Icons3D';

/** Timeline (ms): the overlay fades in, tiles fly out, the page is pushed while the screen is covered, then the overlay fades away. */
const IN_MS = 220;
const FLY_MS = 1250;
const COVERED_AT = 820;
const OUT_AT = 1180;
const OUT_MS = 340;

type Kind = 'filled' | 'dark' | 'outline';
type Piece = { a: number; k: number; w: number; h: number; s: number; rot: number; kind: Kind; tint: string; text?: string; icon?: Icon; delay: number };

/**
 * Decorative pieces only (no real prices or percentages, so nothing here can disagree with the actual coupons).
 * `a` = direction in degrees, `k` = how far out (1 = screen edge), `s` = end scale (bigger = closer to the camera).
 */
const PIECES: Piece[] = [
  { a: -150, k: 0.78, w: 74, h: 56, s: 1.0, rot: -14, kind: 'dark', tint: brand.orange, text: 'SAVE', delay: 0 },
  { a: -105, k: 0.62, w: 66, h: 52, s: 0.9, rot: 10, kind: 'filled', tint: brand.orange, icon: Gift, delay: 40 },
  { a: -62, k: 0.86, w: 80, h: 60, s: 1.15, rot: 16, kind: 'dark', tint: brand.yellow, text: '% OFF', delay: 20 },
  { a: -28, k: 0.66, w: 62, h: 50, s: 0.85, rot: -8, kind: 'outline', tint: brand.gradientPink, icon: Percent, delay: 70 },
  { a: 8, k: 0.9, w: 92, h: 68, s: 1.35, rot: -18, kind: 'filled', tint: brand.orange, icon: Gift, delay: 0 },
  { a: 40, k: 0.64, w: 64, h: 50, s: 0.9, rot: 12, kind: 'dark', tint: brand.orange, text: 'DEALS', delay: 60 },
  { a: 74, k: 0.9, w: 86, h: 64, s: 1.25, rot: 14, kind: 'filled', tint: brand.yellow, icon: Tag, delay: 30 },
  { a: 108, k: 0.7, w: 70, h: 54, s: 1.0, rot: -12, kind: 'outline', tint: brand.blue, text: 'OFFER', delay: 90 },
  { a: 140, k: 0.92, w: 96, h: 70, s: 1.4, rot: 20, kind: 'dark', tint: brand.orange, icon: Gift, delay: 10 },
  { a: 172, k: 0.6, w: 60, h: 48, s: 0.8, rot: -10, kind: 'filled', tint: brand.purple, icon: Percent, delay: 80 },
  { a: -128, k: 0.42, w: 46, h: 38, s: 0.7, rot: 8, kind: 'outline', tint: brand.yellow, text: '%', delay: 120 },
  { a: -78, k: 0.4, w: 44, h: 36, s: 0.7, rot: -16, kind: 'dark', tint: brand.gradientPink, text: 'SAVE', delay: 110 },
  { a: 22, k: 0.4, w: 44, h: 36, s: 0.7, rot: 14, kind: 'outline', tint: brand.orange, icon: Tag, delay: 130 },
  { a: 118, k: 0.42, w: 48, h: 38, s: 0.7, rot: -6, kind: 'dark', tint: brand.yellow, text: '%', delay: 100 },
  { a: 158, k: 0.4, w: 44, h: 36, s: 0.7, rot: 18, kind: 'filled', tint: brand.orange, icon: Gift, delay: 140 },
];

function Tile({ p, t, cx, cy, rx, ry }: { p: Piece; t: SharedValue<number>; cx: number; cy: number; rx: number; ry: number }) {
  const rad = (p.a * Math.PI) / 180;
  const style = useAnimatedStyle(() => {
    const local = Math.min(1, Math.max(0, (t.value * FLY_MS - p.delay) / (FLY_MS - p.delay)));
    const e = 1 - Math.pow(1 - local, 3);
    return {
      opacity: interpolate(local, [0, 0.12, 0.85, 1], [0, 1, 1, 0.92]),
      transform: [
        { translateX: Math.cos(rad) * rx * p.k * e },
        { translateY: Math.sin(rad) * ry * p.k * e },
        { rotate: `${p.rot * e}deg` },
        { scale: 0.25 + (p.s - 0.25) * e },
      ],
    };
  });
  const filled = p.kind === 'filled';
  const dark = p.kind === 'dark';
  const ink = filled ? brand.navy : '#FFFFFF';
  const I = p.icon;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.tile, { left: cx - p.w / 2, top: cy - p.h / 2, width: p.w, height: p.h, borderColor: p.tint, backgroundColor: filled ? p.tint : dark ? '#171A30' : 'transparent', borderWidth: filled ? 0 : 2.5 }, style]}
    >
      {I ? <I size={p.h * 0.5} weight="fill" color={filled ? brand.navy : p.tint} /> : <Text style={{ color: ink, fontWeight: '900', fontSize: Math.max(11, p.h * 0.26), letterSpacing: 0.5 }}>{p.text}</Text>}
    </Animated.View>
  );
}

/**
 * Full-screen "deals" opening for Coupons & Offers: tiles and gift boxes fly out around the 3D ticket.
 * `onCovered` fires once the screen is fully covered (push the page then); `onDone` when the overlay has gone.
 */
export function OffersBurst({ visible, onCovered, onDone }: { visible: boolean; onCovered: () => void; onDone: () => void }) {
  const { width: W, height: H } = useWindowDimensions();
  const gid = `g${useId().replace(/\W/g, '')}`;
  const fade = useSharedValue(0);
  const t = useSharedValue(0);
  const pop = useSharedValue(0);
  const label = useSharedValue(0);

  useEffect(() => {
    if (!visible) return;
    fade.value = 0;
    t.value = 0;
    pop.value = 0;
    label.value = 0;
    fade.value = withSequence(withTiming(1, { duration: IN_MS }), withDelay(OUT_AT - IN_MS, withTiming(0, { duration: OUT_MS, easing: Easing.in(Easing.quad) }, (done) => { if (done) runOnJS(onDone)(); })));
    t.value = withTiming(1, { duration: FLY_MS, easing: Easing.linear });
    pop.value = withDelay(80, withSpring(1, { damping: 9, stiffness: 140 }));
    label.value = withDelay(420, withTiming(1, { duration: 300 }));
    const id = setTimeout(onCovered, COVERED_AT);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const root = useAnimatedStyle(() => ({ opacity: fade.value }));
  const icon = useAnimatedStyle(() => ({
    opacity: pop.value,
    transform: [{ translateY: Math.sin(t.value * Math.PI * 2) * -5 }, { scale: 0.3 + pop.value * 0.7 }, { rotate: `${(1 - pop.value) * -25}deg` }],
  }));
  const text = useAnimatedStyle(() => ({ opacity: label.value, transform: [{ translateY: (1 - label.value) * 10 }] }));

  const cx = W / 2;
  const cy = H * 0.44;
  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={() => {}}>
      <Animated.View style={[StyleSheet.absoluteFill, root]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <LinearGradient colors={['#090B18', brand.navy, '#171A30']} style={StyleSheet.absoluteFill} />
        <Svg pointerEvents="none" width={460} height={460} style={{ position: 'absolute', left: cx - 230, top: cy - 230 }}>
          <Defs>
            <RadialGradient id={gid} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={brand.orange} stopOpacity={0.4} />
              <Stop offset="0.6" stopColor={brand.gradientPink} stopOpacity={0.12} />
              <Stop offset="1" stopColor={brand.orange} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width="460" height="460" fill={`url(#${gid})`} />
        </Svg>
        {PIECES.map((p, i) => <Tile key={i} p={p} t={t} cx={cx} cy={cy} rx={W * 0.62} ry={H * 0.4} />)}
        <Animated.View pointerEvents="none" style={[styles.center, { left: cx - 70, top: cy - 70 }, icon]}>
          <OffersIcon3D size={140} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.caption, { top: cy + 86 }, text]}>
          <Text style={styles.title}>Coupons & Offers</Text>
          <Text style={styles.sub}>Finding deals for you</Text>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  tile: { position: 'absolute', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', width: 140, height: 140 },
  caption: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  title: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  sub: { color: '#B7B9C5', fontSize: 14, marginTop: 4 },
});
