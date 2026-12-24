import { BlurView } from 'expo-blur';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { SharedValue, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';

import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import { FashionObjectsArt } from './objectsRegistry';
import { Glow, ShoppingBagArt } from './FashionObjects';
import { clamp01, easeInOut, easeOutBack } from './entranceMath';

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

type Cfg = { key: keyof typeof FashionObjectsArt; x: number; y: number; s: number; rot: number; d: number; ph: number };
/**
 * Targets are fractions of screen W/H measured from the burst centre. The top ~12%
 * of the screen (logo / status bar) is kept clear on purpose.
 */
const OBJECTS: Cfg[] = [
  { key: 'dress', x: -0.3, y: -0.2, s: 0.36, rot: -14, d: 0, ph: 0 },
  { key: 'hoodie', x: 0.3, y: -0.17, s: 0.36, rot: 12, d: 40, ph: 1.3 },
  { key: 'sneaker', x: -0.27, y: 0.2, s: 0.32, rot: -18, d: 80, ph: 2.1 },
  { key: 'handbag', x: 0.29, y: 0.22, s: 0.3, rot: 10, d: 120, ph: 3.2 },
  { key: 'shades', x: 0.0, y: -0.31, s: 0.26, rot: 6, d: 160, ph: 4.0 },
  { key: 'watch', x: -0.02, y: 0.31, s: 0.24, rot: -8, d: 200, ph: 5.1 },
];
const PARTICLE_COLORS = [brand.gradientPink, brand.yellow, brand.orange, '#FFFFFF', brand.pink];
const PARTICLES = Array.from({ length: 16 }, (_, i) => ({ a: i * 2.39996, r: 0.16 + (i % 5) * 0.075, s: 3 + (i % 3) * 2, c: PARTICLE_COLORS[i % 5], ph: i }));

type Geo = { W: number; H: number; cx: number; cy: number };

const FlyingObject = memo(function FlyingObject({ cfg, t, g }: { cfg: Cfg; t: SharedValue<number>; g: Geo }) {
  const Art = FashionObjectsArt[cfg.key];
  const size = Math.round(g.W * cfg.s);
  const style = useAnimatedStyle(() => {
    const tt = t.value;
    const p2 = clamp01((tt - 300 - cfg.d) / 600); // Phase 2: burst
    const e2 = easeOutBack(p2);
    const e4 = easeInOut(clamp01((tt - 1400) / 500)); // Phase 4: back
    const out = e2 * (1 - e4);
    const fl = clamp01((tt - 800) / 400) * (1 - e4); // Phase 3: float amount
    const x = cfg.x * g.W * out + Math.sin(tt / 260 + cfg.ph) * 9 * fl;
    const y = cfg.y * g.H * out + Math.cos(tt / 310 + cfg.ph) * 11 * fl;
    const scale = (0.12 + 0.88 * e2) * (1 - 0.7 * e4);
    return {
      opacity: clamp01(p2 * 4) * (1 - clamp01((tt - 1700) / 200)),
      transform: [
        { translateX: g.cx - size / 2 + x },
        { translateY: g.cy - size / 2 + y },
        { perspective: 700 },
        { rotateY: `${(1 - e2) * 100 + Math.sin(tt / 380 + cfg.ph) * 16 * fl}deg` },
        { rotateX: `${Math.sin(tt / 450 + cfg.ph) * 10 * fl}deg` },
        { rotateZ: `${cfg.rot * e2 + Math.sin(tt / 500 + cfg.ph) * 5 * fl}deg` },
        { scale },
      ],
    };
  });
  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { width: size, height: size }, style]}>
      <Art size={size} />
    </Animated.View>
  );
});

/** Soft pink light trail dots between the burst centre and the object. */
const Trail = memo(function Trail({ cfg, k, t, g }: { cfg: Cfg; k: number; t: SharedValue<number>; g: Geo }) {
  const d = 10 + (1 - k) * 12;
  const style = useAnimatedStyle(() => {
    const tt = t.value;
    const e2 = easeOutBack(clamp01((tt - 300 - cfg.d) / 600));
    const e4 = easeInOut(clamp01((tt - 1400) / 500));
    const out = Math.min(1, e2) * (1 - e4) * k;
    const vis = clamp01((tt - 320) / 150) * (1 - clamp01((tt - 1000) / 450)) * (1 - e4);
    return {
      opacity: 0.5 * vis,
      transform: [{ translateX: g.cx - d / 2 + cfg.x * g.W * out }, { translateY: g.cy - d / 2 + cfg.y * g.H * out }],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.abs, { width: d, height: d, borderRadius: d / 2, backgroundColor: brand.gradientPink }, style]} />;
});

const Particle = memo(function Particle({ p, t, g }: { p: (typeof PARTICLES)[number]; t: SharedValue<number>; g: Geo }) {
  const style = useAnimatedStyle(() => {
    const tt = t.value;
    const e = easeOutBack(clamp01((tt - 350) / 700));
    const fade = 1 - clamp01((tt - 1450) / 450);
    const r = p.r * g.W * e * (1 - 0.6 * easeInOut(clamp01((tt - 1400) / 500)));
    const sparkle = 0.55 + 0.45 * Math.sin(tt / 110 + p.ph);
    return {
      opacity: clamp01((tt - 350) / 120) * fade * sparkle,
      transform: [
        { translateX: g.cx + Math.cos(p.a + tt / 1600) * r },
        { translateY: g.cy + Math.sin(p.a + tt / 1600) * r * 1.25 },
      ],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.abs, { width: p.s, height: p.s, borderRadius: p.s, backgroundColor: p.c, shadowColor: p.c, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } }, style]} />;
});

type Props = { t: SharedValue<number>; onSkip: () => void };

/** Phases 1–5 of the Explore entrance. Mounted only while running (see ExploreScreen). */
export function ExploreOpeningAnimation({ t, onSkip }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const { colors, isDark } = useTheme();
  const g = useMemo<Geo>(() => ({ W, H, cx: W / 2, cy: H * 0.46 }), [W, H]);
  const bagSize = Math.round(W * 0.3);
  const glowSize = Math.round(W * 1.25);

  const blurProps = useAnimatedProps(() => ({ intensity: 55 * clamp01(t.value / 300) * (1 - clamp01((t.value - 1900) / 300)) }));
  const tint = useAnimatedStyle(() => ({ opacity: 0.5 * clamp01(t.value / 300) * (1 - clamp01((t.value - 1900) / 300)) }));
  const glow = useAnimatedStyle(() => {
    const tt = t.value;
    const a = clamp01(tt / 300) * (1 - clamp01((tt - 1400) / 500));
    return { opacity: 0.9 * a * (0.85 + 0.15 * Math.sin(tt / 140)), transform: [{ translateX: g.cx - glowSize / 2 }, { translateY: g.cy - glowSize / 2 }, { scale: 0.6 + 0.4 * easeOutBack(clamp01(tt / 300)) }] };
  });
  const bag = useAnimatedStyle(() => {
    const tt = t.value;
    const inn = easeOutBack(clamp01(tt / 300));
    const out = clamp01((tt - 1400) / 500);
    return {
      opacity: clamp01(tt / 180) * (1 - clamp01((tt - 1500) / 350)),
      transform: [
        { translateX: g.cx - bagSize / 2 },
        { translateY: g.cy - bagSize / 2 },
        { perspective: 700 },
        { rotateY: `${Math.sin(tt / 260) * 14}deg` },
        { scale: (0.2 + 0.8 * inn) * (1 + 0.04 * Math.sin(tt / 120)) * (1 - 0.6 * out) },
      ],
    };
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="auto">
      <AnimatedBlur animatedProps={blurProps} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.canvasTop }, tint]} />
      <Animated.View pointerEvents="none" style={[styles.abs, { width: glowSize, height: glowSize }, glow]}>
        <Glow size={glowSize} />
      </Animated.View>
      {OBJECTS.flatMap((o) => [0.35, 0.65].map((k) => <Trail key={`${o.key}-${k}`} cfg={o} k={k} t={t} g={g} />))}
      {PARTICLES.map((p, i) => (
        <Particle key={i} p={p} t={t} g={g} />
      ))}
      <Animated.View pointerEvents="none" style={[styles.abs, { width: bagSize, height: bagSize }, bag]}>
        <ShoppingBagArt size={bagSize} />
      </Animated.View>
      {OBJECTS.map((o) => (
        <FlyingObject key={o.key} cfg={o} t={t} g={g} />
      ))}
      {/* Tap anywhere to skip — also guarantees the overlay can never trap the user. */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onSkip} accessibilityRole="button" accessibilityLabel="Skip intro animation" />
    </View>
  );
}

const styles = StyleSheet.create({ abs: { position: 'absolute', left: 0, top: 0 } });
