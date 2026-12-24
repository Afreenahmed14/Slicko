import { LinearGradient } from 'expo-linear-gradient';
import { TShirt } from 'phosphor-react-native';
import { memo, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

import { brand } from '../../theme/colors';
import type { CartItem } from '../../types/cart';
import { ArtImage } from '../home/ArtImage';
import { BeamArt, CartBack, CartFront, DiscArt, HoloGlow } from './HoloParts';
import { CART_H, CART_W, Geo, MAX_PRODUCTS, OPEN_ART, CART_K, TILE_H, TILE_W, cartFrame, makeGeo, particle, productFrame, stageFrame } from './holoMath';

type Shared = { t: SharedValue<number>; dismiss: SharedValue<number>; n: number; g: Geo };

const DISC_W = 160;
const PARTICLES = 12;
const clamp = (x: number) => {
  'worklet';
  return x < 0 ? 0 : x > 1 ? 1 : x;
};

const Tile = memo(function Tile({ i, item, s }: { i: number; item: CartItem; s: Shared }) {
  const { t, dismiss, n, g } = s;
  const outer = useAnimatedStyle(() => {
    const f = productFrame(t.value, i, n, g);
    return {
      opacity: f.opacity * (1 - dismiss.value),
      zIndex: f.z,
      transform: [
        { translateX: f.x - TILE_W / 2 },
        { translateY: f.y - TILE_H / 2 },
        { perspective: 700 },
        { rotateX: `${f.rotX}deg` },
        { rotateY: `${f.rotY}deg` },
        { rotateZ: `${f.rotZ}deg` },
        { scale: f.scale },
      ],
    };
  });
  // Scan-in: the visible portion grows from the bottom up (the beam "prints" the product).
  const clip = useAnimatedStyle(() => ({ height: TILE_H * productFrame(t.value, i, n, g).scan }));
  const edge = useAnimatedStyle(() => {
    const f = productFrame(t.value, i, n, g);
    return { opacity: f.scan < 1 ? 0.95 : 0 };
  });
  const tint = useAnimatedStyle(() => ({ opacity: 0.55 * productFrame(t.value, i, n, g).tint }));
  const halo = useAnimatedStyle(() => ({ opacity: 0.55 * productFrame(t.value, i, n, g).glow }));
  const outline = useAnimatedStyle(() => ({ opacity: 0.55 + 0.45 * productFrame(t.value, i, n, g).scan }));

  return (
    <Animated.View pointerEvents="none" style={[styles.abs, { width: TILE_W, height: TILE_H }, outer]}>
      <Animated.View style={[styles.halo, halo]}>
        <HoloGlow size={TILE_W * 2.1} />
      </Animated.View>
      <Animated.View style={[styles.clip, clip]}>
        {/* the customer's real product image (remote URL → bundled key → branded placeholder, via ArtImage) */}
        <ArtImage image={item} icon={TShirt} label={item.name} style={styles.img} />
        <Animated.View style={[StyleSheet.absoluteFill, tint]}>
          <LinearGradient colors={[brand.gradientPink + '66', brand.orange + '1F', 'transparent']} start={{ x: 0, y: 1 }} end={{ x: 0, y: 0 }} style={StyleSheet.absoluteFill} />
          {[0.18, 0.34, 0.5, 0.66, 0.82].map((p) => (
            <View key={p} style={[styles.scanline, { top: TILE_H * p }]} />
          ))}
        </Animated.View>
        <Animated.View style={[styles.edge, edge]} />
      </Animated.View>
      <Animated.View style={[styles.outline, outline]} />
    </Animated.View>
  );
});

const Spark = memo(function Spark({ j, s }: { j: number; s: Shared }) {
  const { t, dismiss, n, g } = s;
  const style = useAnimatedStyle(() => {
    const beam = stageFrame(t.value, n).beam;
    const p = particle(t.value, j, g, beam);
    return { opacity: p.o * (1 - dismiss.value), transform: [{ translateX: p.x }, { translateY: p.y }] };
  });
  const sz = 2 + (j % 3);
  return <Animated.View pointerEvents="none" style={[styles.abs, { width: sz, height: sz, borderRadius: sz, backgroundColor: j % 3 === 0 ? '#fff' : j % 3 === 1 ? brand.gradientPink : brand.orange }, style]} />;
});

/**
 * Cinematic cart entry (≈1.5–1.8 s, UI-thread driven):
 *  1 scrim + projection disc/beam + glowing wireframe cart appear
 *  2 the customer's real products rise from the disc, scan in, float and tilt in 3D
 *  3 each product arcs along a curve into the cart, shrinking; the cart pulses per arrival, then bounces once
 *  4 everything dissolves to reveal the real Cart page (already laid out underneath — no reload, no spinner)
 * Decorative: `pointerEvents="none"`, hidden from screen readers.
 */
export function CartHoloAnimation({ t, dismiss, items }: { t: SharedValue<number>; dismiss: SharedValue<number>; items: CartItem[] }) {
  const { width: W, height: H } = useWindowDimensions();
  const g = useMemo(() => makeGeo(W, H), [W, H]);
  const shown = useMemo(() => items.slice(0, MAX_PRODUCTS), [items]);
  const n = shown.length;
  const s = useMemo<Shared>(() => ({ t, dismiss, n, g }), [t, dismiss, n, g]);

  const beamH = g.oy - H * 0.27;
  const scrim = useAnimatedStyle(() => ({ opacity: stageFrame(t.value, n).scrim * (1 - dismiss.value) }));
  const disc = useAnimatedStyle(() => {
    const f = stageFrame(t.value, n);
    return { opacity: f.disc * (1 - dismiss.value), transform: [{ translateX: g.ox - DISC_W / 2 }, { translateY: g.oy - (DISC_W * 0.28) / 2 }, { scaleX: 0.7 + 0.3 * f.disc }] };
  });
  const beam = useAnimatedStyle(() => ({ opacity: stageFrame(t.value, n).beam * 0.95 * (1 - dismiss.value), transform: [{ translateX: g.ox - 95 }, { translateY: g.oy - beamH }] }));
  const scan = useAnimatedStyle(() => {
    const f = stageFrame(t.value, n);
    return { opacity: Math.sin(clamp((t.value - 220) / 480) * Math.PI) * f.beam * (1 - dismiss.value), transform: [{ translateX: g.ox - 80 }, { translateY: g.oy - beamH * f.scan }] };
  });
  const discGlow = useAnimatedStyle(() => ({ opacity: 0.7 * stageFrame(t.value, n).disc * (1 - dismiss.value), transform: [{ translateX: g.ox - 130 }, { translateY: g.oy - 130 }] }));

  const cartPose = () => {
    'worklet';
    const f = cartFrame(t.value, n);
    return {
      opacity: f.opacity * (1 - dismiss.value),
      transform: [{ translateX: g.cx - CART_W / 2 }, { translateY: g.cy - CART_H / 2 + f.lift }, { perspective: 800 }, { rotateX: '-6deg' }, { scale: f.scale }],
    };
  };
  const cartBack = useAnimatedStyle(cartPose);
  const cartFront = useAnimatedStyle(cartPose);
  const cartGlow = useAnimatedStyle(() => ({ opacity: cartFrame(t.value, n).glow * (1 - dismiss.value), transform: [{ translateX: g.cx - 160 }, { translateY: g.cy - 150 }] }));
  const openGlow = useAnimatedStyle(() => {
    const f = cartFrame(t.value, n);
    return { opacity: f.pulse * (1 - dismiss.value) * f.opacity, transform: [{ translateX: g.cx + (OPEN_ART.x - 80) * CART_K - 60 }, { translateY: g.cy + (OPEN_ART.y - 65) * CART_K - 22 }, { scale: 0.85 + 0.35 * f.pulse }] };
  });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: brand.navy }, scrim]} />

      <Animated.View style={[styles.abs, discGlow, { zIndex: 0 }]}><HoloGlow size={260} /></Animated.View>
      <Animated.View style={[styles.abs, { width: 190, height: beamH, zIndex: 0 }, beam]}><BeamArt width={190} height={beamH} /></Animated.View>
      <Animated.View style={[styles.abs, { width: 160, height: 3, zIndex: 0 }, scan]}>
        <LinearGradient colors={['transparent', '#fff', brand.gradientPink, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.abs, { width: DISC_W, height: DISC_W * 0.28, zIndex: 0 }, disc]}><DiscArt width={DISC_W} /></Animated.View>
      {Array.from({ length: PARTICLES }, (_, j) => <Spark key={j} j={j} s={s} />)}

      <Animated.View style={[styles.abs, { width: 320, height: 300, zIndex: 0 }, cartGlow]}><HoloGlow size={320} /></Animated.View>
      <Animated.View style={[styles.abs, { width: CART_W, height: CART_H, zIndex: 1 }, cartBack]}><CartBack size={CART_W} /></Animated.View>
      <Animated.View style={[styles.abs, { width: 120, height: 44, zIndex: 3 }, openGlow]}><HoloGlow size={120} strength={1.4} /></Animated.View>

      {shown.map((item, i) => <Tile key={item.id} i={i} item={item} s={s} />)}

      <Animated.View style={[styles.abs, { width: CART_W, height: CART_H, zIndex: 20 }, cartFront]}><CartFront size={CART_W} /></Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
  halo: { position: 'absolute', left: -TILE_W * 0.55, top: -TILE_H * 0.4, width: TILE_W * 2.1, height: TILE_W * 2.1 },
  clip: { position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden', borderRadius: 14 },
  img: { position: 'absolute', left: 0, bottom: 0, width: TILE_W, height: TILE_H, borderRadius: 14 },
  scanline: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: '#fff', opacity: 0.16 },
  edge: { position: 'absolute', left: 0, right: 0, top: 0, height: 2, backgroundColor: '#fff' },
  outline: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 14, borderWidth: 1.5, borderColor: brand.gradientPink },
});
