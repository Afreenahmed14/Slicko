import { LinearGradient } from 'expo-linear-gradient';
import { Heart } from 'phosphor-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import { WishlistIcon3D } from '../profile/Icons3D';

const BEAT = 1500;

function Ring({ delay }: { delay: number }) {
  const r = useSharedValue(0);
  useEffect(() => {
    r.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2000, easing: Easing.out(Easing.quad) }), -1, false));
  }, [r, delay]);
  const s = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - r.value), transform: [{ scale: 0.55 + r.value * 1.2 }] }));
  return <Animated.View pointerEvents="none" style={[styles.ring, s]} />;
}

/** A little heart that drifts up and fades, forever. */
function Drift({ x, delay, dur, size }: { x: number; delay: number; dur: number; size: number }) {
  const u = useSharedValue(0);
  useEffect(() => {
    u.value = withDelay(delay, withRepeat(withTiming(1, { duration: dur, easing: Easing.out(Easing.quad) }), -1, false));
  }, [u, delay, dur]);
  const s = useAnimatedStyle(() => ({
    opacity: interpolate(u.value, [0, 0.2, 1], [0, 0.85, 0]),
    transform: [{ translateY: -u.value * 70 }, { translateX: Math.sin(u.value * 6) * 8 }, { scale: 0.6 + u.value * 0.5 }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x, bottom: 16 }, s]}>
      <Heart size={size} weight="fill" color={brand.gradientPink} />
    </Animated.View>
  );
}

/**
 * 3D "heartbeat" header for the wishlist: the card tips in with perspective and keeps swaying a little,
 * the glossy heart beats (lub-dub) inside pulsing rings, and small hearts float up.
 */
export function WishlistHero({ run }: { run: number }) {
  const { colors, isDark, typography } = useTheme();
  const enter = useSharedValue(0);
  const sway = useSharedValue(0);
  const beat = useSharedValue(1);

  useEffect(() => {
    enter.value = 0;
    enter.value = withSpring(1, { damping: 12, stiffness: 90 });
  }, [enter, run]);
  useEffect(() => {
    sway.value = withRepeat(withSequence(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), withTiming(-1, { duration: 2600, easing: Easing.inOut(Easing.sin) })), -1, true);
    beat.value = withRepeat(
      withSequence(withTiming(1.16, { duration: 130 }), withTiming(1, { duration: 150 }), withTiming(1.1, { duration: 130 }), withTiming(1, { duration: 200 }), withTiming(1, { duration: BEAT - 610 })),
      -1,
      false,
    );
  }, [sway, beat]);

  const card = useAnimatedStyle(() => ({
    opacity: Math.min(1, enter.value * 2),
    transform: [{ perspective: 900 }, { translateY: (1 - enter.value) * 30 }, { rotateX: `${(1 - enter.value) * 38}deg` }, { rotateY: `${sway.value * 3.5}deg` }, { rotateX: `${sway.value * -1.5}deg` }],
  }));
  const heart = useAnimatedStyle(() => ({ transform: [{ scale: beat.value }] }));

  return (
    <Animated.View style={[styles.card, { borderColor: brand.gradientPink + (isDark ? '66' : '44'), backgroundColor: colors.surface }, card]}>
      <LinearGradient colors={[brand.gradientPink + (isDark ? '40' : '26'), brand.purple + (isDark ? '30' : '14'), 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Drift x={26} delay={0} dur={2600} size={12} />
      <Drift x={92} delay={900} dur={3000} size={16} />
      <Drift x={150} delay={1700} dur={2400} size={11} />
      <View style={styles.stage}>
        <Ring delay={0} />
        <Ring delay={1000} />
        <Animated.View style={heart}>
          <WishlistIcon3D size={74} />
        </Animated.View>
      </View>
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={[typography.title, { color: colors.textPrimary }]}>Saved with love</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13.5, marginTop: 3 }}>Tap View Similar on any style to find more like it</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 26, borderWidth: StyleSheet.hairlineWidth * 2, padding: 16, marginBottom: 14, overflow: 'hidden' },
  stage: { width: 92, height: 92, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 92, height: 92, borderRadius: 46, borderWidth: 2.5, borderColor: brand.gradientPink },
});
