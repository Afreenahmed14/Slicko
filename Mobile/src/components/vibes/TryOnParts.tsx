import { LinearGradient } from 'expo-linear-gradient';
import { MagicWand, Sparkle, UserFocus } from 'phosphor-react-native';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Image, PanResponder, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { ArtImage } from '../home/ArtImage';
import { GLASS } from './vibesUi';
import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import type { LineView } from '../../types/vibes';

export const thumbOf = (v: LineView) => ({ imageUrl: v.colour?.images?.[0] ?? v.line.details?.images?.[0] ?? v.line.product.imageUrl, imageKey: v.line.product.imageKey });

/** Overlapping circular thumbnails of the pieces that will be tried on. */
export const ThumbStack = memo(function ThumbStack({ items, size = 38, max = 4 }: { items: LineView[]; size?: number; max?: number }) {
  const { colors } = useTheme();
  const shown = items.slice(0, max);
  const rest = items.length - shown.length;
  const ring = { width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: colors.surface } as const;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {shown.map((v, i) => <ArtImage key={v.id} image={thumbOf(v)} studio label={v.line.product.name} style={[ring, i > 0 && { marginLeft: -size * 0.3 }]} />)}
      {rest > 0 ? <View style={[ring, { marginLeft: -size * 0.3, backgroundColor: colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' }]}><Text style={{ color: colors.textPrimary, fontSize: 11, fontWeight: '800' }}>+{rest}</Text></View> : null}
    </View>
  );
});

const Corner = ({ pos, color }: { pos: 'tl' | 'tr' | 'bl' | 'br'; color: string }) => (
  <View pointerEvents="none" style={[
    styles.corner, { borderColor: color },
    pos === 'tl' && { top: 16, left: 16, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 14 },
    pos === 'tr' && { top: 16, right: 16, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 14 },
    pos === 'bl' && { bottom: 16, left: 16, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 14 },
    pos === 'br' && { bottom: 16, right: 16, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 14 },
  ]} />
);

/** Empty "add your photo" stage: framing brackets + a clear instruction. */
export function PhotoGuide({ height }: { height: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.stage, { height, backgroundColor: colors.surfaceMuted }]}>
      {(['tl', 'tr', 'bl', 'br'] as const).map((p) => <Corner key={p} pos={p} color={colors.accent} />)}
      <LinearGradient colors={[brand.gradientPink, brand.orange]} style={styles.guideIcon}><UserFocus size={30} weight="light" color="#fff" /></LinearGradient>
      <Text style={{ color: colors.textPrimary, fontSize: 16, fontWeight: '700', marginTop: 14 }}>Add your photo</Text>
      <Text style={{ color: colors.textSecondary, fontSize: 13, lineHeight: 18, marginTop: 4, textAlign: 'center', maxWidth: 240 }}>A clear, full-length photo facing the camera works best.</Text>
    </View>
  );
}

/** The customer's photo with an elegant "AI is working" treatment. No progress is implied or faked. */
export function ProcessingStage({ uri, height }: { uri: string; height: number }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const scan = useSharedValue(0);
  const pulse = useSharedValue(0);
  const spark = [useSharedValue(0), useSharedValue(0), useSharedValue(0)];
  useEffect(() => {
    if (reduced) return;
    scan.set(withRepeat(withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.quad) }), -1, true));
    pulse.set(withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0, { duration: 900 })), -1));
    spark.forEach((s, i) => s.set(withDelay(i * 380, withRepeat(withSequence(withTiming(1, { duration: 700 }), withTiming(0.15, { duration: 700 })), -1))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  const BEAM = 110;
  const beam = useAnimatedStyle(() => ({ transform: [{ translateY: scan.value * (height - BEAM) }] }));
  const badge = useAnimatedStyle(() => ({ transform: [{ scale: 1 + pulse.value * 0.12 }], opacity: 0.85 + pulse.value * 0.15 }));
  const s0 = useAnimatedStyle(() => ({ opacity: spark[0].value, transform: [{ scale: 0.6 + spark[0].value * 0.5 }] }));
  const s1 = useAnimatedStyle(() => ({ opacity: spark[1].value, transform: [{ scale: 0.6 + spark[1].value * 0.5 }] }));
  const s2 = useAnimatedStyle(() => ({ opacity: spark[2].value, transform: [{ scale: 0.6 + spark[2].value * 0.5 }] }));
  return (
    <View style={[styles.stage, { height, backgroundColor: colors.surfaceMuted }]} accessibilityLiveRegion="polite" accessibilityLabel="Creating your look. This can take up to a minute.">
      <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="contain" accessibilityLabel="Your photo" />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,15,43,0.50)' }]} />
      <Animated.View style={[styles.beam, { height: BEAM }, beam]} pointerEvents="none">
        <LinearGradient colors={['transparent', brand.gradientPink + '88', brand.orange + 'BB']} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={[brand.blue, brand.purple, brand.gradientPink, brand.orange, brand.yellow]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.beamLine} />
      </Animated.View>
      <Animated.View style={[styles.sparkle, { top: '18%', left: '16%' }, s0]}><Sparkle size={20} weight="fill" color="#fff" /></Animated.View>
      <Animated.View style={[styles.sparkle, { top: '30%', right: '14%' }, s1]}><Sparkle size={26} weight="fill" color="#fff" /></Animated.View>
      <Animated.View style={[styles.sparkle, { bottom: '24%', left: '22%' }, s2]}><Sparkle size={16} weight="fill" color="#fff" /></Animated.View>
      <View style={styles.procCenter} pointerEvents="none">
        <Animated.View style={badge}><LinearGradient colors={[brand.gradientPink, brand.orange]} style={styles.procBadge}><MagicWand size={26} weight="fill" color="#fff" /></LinearGradient></Animated.View>
        <Text style={styles.procTitle}>Creating your look…</Text>
        <Text style={styles.procSub}>This can take up to a minute</Text>
      </View>
    </View>
  );
}

/**
 * Before / after reveal: drag the handle (or use the accessibility increment / decrement actions).
 * Both images are letterboxed identically so the two halves line up.
 */
export function BeforeAfter({ before, after, height, onAfterError }: { before: string; after: string; height: number; onAfterError: () => void }) {
  const { colors } = useTheme();
  const [w, setW] = useState(0);
  const wRef = useRef(0);
  const pos = useSharedValue(0.5);
  const startRef = useRef(0.5);
  const clamp = (n: number) => Math.min(0.97, Math.max(0.03, n));
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 2 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      // Tap-to-jump: start from where the finger landed, then follow the drag.
      if (wRef.current) { startRef.current = clamp(e.nativeEvent.locationX / wRef.current); pos.set(startRef.current); }
    },
    onPanResponderMove: (_, g) => { if (wRef.current) pos.set(clamp(startRef.current + g.dx / wRef.current)); },
  }), [pos]);

  const clip = useAnimatedStyle(() => ({ width: pos.value * w }));
  const handle = useAnimatedStyle(() => ({ transform: [{ translateX: pos.value * w - 22 }] }));
  const nudge = (d: number) => pos.set(withTiming(clamp(pos.value + d), { duration: 160 }));

  return (
    <View
      style={[styles.stage, { height, backgroundColor: colors.surfaceMuted, padding: 0 }]}
      onLayout={(e) => { const nw = e.nativeEvent.layout.width; wRef.current = nw; setW(nw); }}
      {...pan.panHandlers}
      accessible accessibilityRole="adjustable" accessibilityLabel="Before and after comparison slider"
      accessibilityActions={[{ name: 'increment', label: 'Show more of your photo' }, { name: 'decrement', label: 'Show more of the AI preview' }]}
      onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment' ? 0.15 : -0.15)}
    >
      <Image source={{ uri: after }} style={StyleSheet.absoluteFill} resizeMode="contain" onError={onAfterError} accessibilityLabel="AI-generated try-on result" />
      <Animated.View style={[styles.clip, clip]} pointerEvents="none">
        <Image source={{ uri: before }} style={{ width: w, height }} resizeMode="contain" accessibilityLabel="Your original photo" />
      </Animated.View>
      <Animated.View style={[styles.handleWrap, handle]} pointerEvents="none">
        <View style={styles.handleLine} />
        <View style={styles.knob}><LinearGradient colors={[brand.gradientPink, brand.orange]} style={styles.knobIn}><Text style={styles.knobText}>‹ ›</Text></LinearGradient></View>
      </Animated.View>
      <View style={[styles.tag, { left: 12 }]} pointerEvents="none"><Text style={styles.tagText}>BEFORE</Text></View>
      <View style={[styles.tag, { right: 12 }]} pointerEvents="none"><Text style={styles.tagText}>AFTER</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', padding: 20 },
  corner: { position: 'absolute', width: 34, height: 34 },
  guideIcon: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center' },
  beam: { position: 'absolute', left: 0, right: 0, top: 0 },
  beamLine: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3 },
  sparkle: { position: 'absolute' },
  procCenter: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  procBadge: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  procTitle: { color: '#fff', marginTop: 14, fontWeight: '700', fontSize: 17 },
  procSub: { color: 'rgba(255,255,255,0.8)', marginTop: 4, fontSize: 12.5 },
  clip: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
  handleWrap: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 44, alignItems: 'center', justifyContent: 'center' },
  handleLine: { position: 'absolute', top: 0, bottom: 0, width: 2, backgroundColor: '#fff' },
  knob: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  knobIn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  knobText: { color: '#fff', fontSize: 15, fontWeight: '800', marginTop: -2 },
  tag: { position: 'absolute', top: 12, height: 24, borderRadius: 12, paddingHorizontal: 10, backgroundColor: GLASS.bg, borderWidth: 1, borderColor: GLASS.border, justifyContent: 'center' },
  tagText: { color: '#fff', fontSize: 9.5, fontWeight: '800', letterSpacing: 1.2 },
});
