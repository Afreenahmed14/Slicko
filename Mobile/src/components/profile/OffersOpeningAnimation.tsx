import { LinearGradient } from 'expo-linear-gradient';
import { Gift, Percent, Tag } from 'phosphor-react-native';
import { memo, useEffect, useRef } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, SharedValue, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { brand } from '../../theme/colors';
import { clamp01, easeInOut, easeOutBack } from '../explore/entranceMath';
import { premiumOrange } from './tokens';

/** Time (ms) when the page starts to show through, and when the overlay is gone. */
export const OFFERS_REVEAL_MS = 1900;
export const OFFERS_DONE_MS = 2350;

const LOGO = require('../../assets/images/slicko-logo-full-dark.png');
const FULL_W = 2172;
const FULL_H = 724;
const BOX = { x: 296, y: 126, w: 1582, h: 470 }; // visible artwork bounds inside the file (same crop as <Logo />)

type Kind = 'save' | 'offer' | 'coupon' | 'gift' | 'percent' | 'tag';
type Cfg = { kind: Kind; solid: boolean; x: number; y: number; s: number; rot: number; d: number; ph: number; depth: number };
/**
 * Offer tiles burst out of the logo. Targets are fractions of screen W/H from the centre.
 * Big tiles with low `depth` opacity sit "near the camera" and run off the edges; small ones are far away.
 */
const TILES: Cfg[] = [
  { kind: 'save', solid: false, x: -0.27, y: -0.13, s: 0.27, rot: -14, d: 0, ph: 0, depth: 1 },
  { kind: 'offer', solid: false, x: 0.24, y: -0.2, s: 0.22, rot: 12, d: 50, ph: 1.3, depth: 1 },
  { kind: 'gift', solid: true, x: 0.3, y: -0.06, s: 0.17, rot: 10, d: 90, ph: 2.1, depth: 1 },
  { kind: 'coupon', solid: false, x: -0.3, y: 0.17, s: 0.26, rot: -10, d: 130, ph: 3.2, depth: 1 },
  { kind: 'percent', solid: true, x: 0.1, y: 0.19, s: 0.2, rot: 8, d: 170, ph: 4.0, depth: 1 },
  { kind: 'tag', solid: false, x: -0.05, y: -0.27, s: 0.15, rot: 6, d: 210, ph: 5.1, depth: 1 },
  { kind: 'gift', solid: true, x: -0.46, y: -0.34, s: 0.46, rot: -12, d: 60, ph: 0.7, depth: 0.5 },
  { kind: 'gift', solid: true, x: 0.5, y: 0.36, s: 0.5, rot: 14, d: 120, ph: 1.9, depth: 0.5 },
  { kind: 'offer', solid: false, x: 0.5, y: -0.3, s: 0.4, rot: 10, d: 100, ph: 2.6, depth: 0.45 },
  { kind: 'percent', solid: true, x: -0.45, y: 0.4, s: 0.42, rot: -8, d: 160, ph: 3.7, depth: 0.5 },
];
const LABEL: Partial<Record<Kind, string>> = { save: 'SAVE MORE', offer: 'OFFER', coupon: 'COUPON' };
const ICON = { gift: Gift, percent: Percent, tag: Tag } as const;

type Geo = { W: number; H: number; cx: number; cy: number };

/** One square tile: solid = premium orange with a navy icon; outline = navy with an orange edge and white text. */
function TileFace({ cfg, size }: { cfg: Cfg; size: number }) {
  const label = LABEL[cfg.kind];
  const Ico = label ? null : ICON[cfg.kind as keyof typeof ICON];
  const r = size * 0.18;
  const inner = (
    <>
      {label ? (
        <Text numberOfLines={2} style={[styles.tileText, { fontSize: size * 0.2, lineHeight: size * 0.24 }]}>{label}</Text>
      ) : Ico ? (
        <Ico size={size * 0.52} weight="fill" color={cfg.solid ? brand.navy : brand.orange} />
      ) : null}
    </>
  );
  return cfg.solid ? (
    <LinearGradient colors={premiumOrange.colors} start={premiumOrange.start} end={premiumOrange.end} style={[styles.tile, { width: size, height: size, borderRadius: r }]}>{inner}</LinearGradient>
  ) : (
    <View style={[styles.tile, { width: size, height: size, borderRadius: r, backgroundColor: '#0E1638', borderWidth: Math.max(2, size * 0.04), borderColor: brand.orange }]}>{inner}</View>
  );
}

const FlyingTile = memo(function FlyingTile({ cfg, t, g }: { cfg: Cfg; t: SharedValue<number>; g: Geo }) {
  const size = Math.round(g.W * cfg.s);
  const style = useAnimatedStyle(() => {
    const tt = t.value;
    const e = easeOutBack(clamp01((tt - 150 - cfg.d) / 700)); // burst out of the logo
    const fl = clamp01((tt - 800) / 400); // drift amount
    const out = easeInOut(clamp01((tt - 1650) / 450)); // zoom past the camera while leaving
    const x = cfg.x * g.W * e * (1 + out * 0.5) + Math.sin(tt / 280 + cfg.ph) * 9 * fl;
    const y = cfg.y * g.H * e * (1 + out * 0.5) + Math.cos(tt / 330 + cfg.ph) * 11 * fl;
    return {
      opacity: clamp01(e * 3) * cfg.depth * (1 - out),
      transform: [
        { translateX: g.cx - size / 2 + x },
        { translateY: g.cy - size / 2 + y },
        { perspective: 700 },
        { rotateY: `${(1 - Math.min(e, 1)) * 100 + Math.sin(tt / 360 + cfg.ph) * 15 * fl}deg` },
        { rotateX: `${Math.sin(tt / 430 + cfg.ph) * 10 * fl}deg` },
        { rotateZ: `${cfg.rot * e + Math.sin(tt / 500 + cfg.ph) * 5 * fl}deg` },
        { scale: (0.12 + 0.88 * e) * (1 + out * 0.6) },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { width: size, height: size }, style]}>
      <TileFace cfg={cfg} size={size} />
    </Animated.View>
  );
});

type Props = { onReveal: () => void; onDone: () => void };

/**
 * Plays when Coupons & Offers opens: the SLICKO logo pops in on navy, offer tiles burst out and drift around it,
 * then everything zooms past the camera and the page appears. Tap anywhere to skip.
 * `onReveal` fires as the page starts to show through; `onDone` when this overlay can unmount.
 */
export function OffersOpeningAnimation({ onReveal, onDone }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const t = useSharedValue(0);
  const finished = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const g: Geo = { W, H, cx: W / 2, cy: H * 0.46 };

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    timers.current.forEach(clearTimeout);
    onReveal();
    onDone();
  };
  useEffect(() => {
    t.value = withTiming(OFFERS_DONE_MS, { duration: OFFERS_DONE_MS, easing: Easing.linear });
    timers.current = [setTimeout(onReveal, OFFERS_REVEAL_MS), setTimeout(finish, OFFERS_DONE_MS + 40)];
    return () => {
      cancelAnimation(t);
      timers.current.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logoW = Math.min(W * 0.62, 260);
  const k = logoW / BOX.w;
  const logoH = BOX.h * k;
  const root = useAnimatedStyle(() => ({ opacity: 1 - easeInOut(clamp01((t.value - OFFERS_REVEAL_MS) / (OFFERS_DONE_MS - OFFERS_REVEAL_MS))) }));
  const logo = useAnimatedStyle(() => {
    const tt = t.value;
    const e = easeOutBack(clamp01((tt - 80) / 650));
    const out = easeInOut(clamp01((tt - 1650) / 450));
    return { opacity: clamp01(tt / 220) * (1 - out), transform: [{ scale: (0.5 + 0.5 * e) * (1 + out * 0.35) }] };
  });
  const glow = useAnimatedStyle(() => {
    const tt = t.value;
    const out = easeInOut(clamp01((tt - 1650) / 450));
    return { opacity: 0.55 * clamp01(tt / 400) * (1 - out), transform: [{ scale: 0.8 + 0.12 * Math.sin(tt / 320) + out * 0.8 }] };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, root]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Skip intro" onPress={finish} style={StyleSheet.absoluteFill}>
        <Animated.View pointerEvents="none" style={[styles.abs, styles.glow, { left: g.cx - 150, top: g.cy - 150 }, glow]}>
          <LinearGradient colors={[brand.purple, brand.gradientPink, 'rgba(8,15,43,0)']} start={{ x: 0.2, y: 0.1 }} end={{ x: 0.9, y: 0.95 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
        {TILES.map((c, i) => <FlyingTile key={i} cfg={c} t={t} g={g} />)}
        <Animated.View pointerEvents="none" style={[styles.abs, { left: g.cx - logoW / 2, top: g.cy - logoH / 2 }, logo]}>
          <View accessible accessibilityRole="image" accessibilityLabel="SLICKO" style={{ width: logoW, height: logoH, overflow: 'hidden' }}>
            <Image source={LOGO} resizeMode="stretch" style={{ position: 'absolute', width: FULL_W * k, height: FULL_H * k, left: -BOX.x * k, top: -BOX.y * k }} />
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: brand.navy, zIndex: 20, overflow: 'hidden' },
  abs: { position: 'absolute' },
  glow: { width: 300, height: 300, borderRadius: 150, overflow: 'hidden' },
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tileText: { color: '#FFFFFF', fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
});
