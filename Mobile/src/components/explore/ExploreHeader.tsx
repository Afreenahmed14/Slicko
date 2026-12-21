import { Sparkle } from 'phosphor-react-native';
import { useEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { useGlobalHeaderMetrics } from '../header/GlobalHeader';

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

function Twinkle({ size, delay, style }: { size: number; delay: number; style: object }) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const o = useSharedValue(reduced ? 1 : 0.2);
  useEffect(() => {
    if (reduced) return;
    o.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 700 }), withTiming(0.2, { duration: 900 })), -1));
  }, [reduced, delay, o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ scale: 0.7 + o.value * 0.5 }] }));
  return (
    <Animated.View style={[styles.sparkle, style, a]} pointerEvents="none">
      <Sparkle size={size} weight="fill" color={colors.highlight} />
    </Animated.View>
  );
}

export function ExploreHeader() {
  const { colors, typography } = useTheme();
  const { contentTop } = useGlobalHeaderMetrics();
  return (
    // Logo, wishlist, notifications and delivery location come from the shared GlobalHeader.
    <View style={{ paddingTop: contentTop, paddingHorizontal: GUTTER }}>
      <View style={styles.titleRow}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary, fontFamily: serif }]}>Explore</Text>
        <View style={{ width: 34, height: 34 }}>
          <Twinkle size={20} delay={0} style={{ top: 0, left: 4 }} />
          <Twinkle size={13} delay={350} style={{ top: 14, left: 20 }} />
          <Twinkle size={10} delay={700} style={{ top: 2, left: 24 }} />
        </View>
      </View>
      <Text style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]}>Find your next style</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  title: { fontSize: 36, lineHeight: 42, fontWeight: '700', letterSpacing: -0.5 },
  sparkle: { position: 'absolute' },
});
