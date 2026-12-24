import { router } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '../src/components/common/PressableScale';
import { useTheme } from '../src/theme/theme';

const LOGO = require('../src/assets/images/slicko-logo.png');
const LOGO_RATIO = 569 / 724;

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Animated.View entering={FadeIn.duration(600)} style={styles.logoWrap}>
        <Image source={LOGO} style={styles.logo} resizeMode="contain" accessibilityLabel="SLICKO logo" />
        <Text style={[styles.wordmark, { color: colors.textPrimary }]}>SLICKO</Text>
      </Animated.View>

      <View style={styles.center}>
        <Animated.Text entering={FadeInDown.delay(200).duration(700)} style={[styles.heading, { color: colors.textPrimary }]}>
          Welcome to SLICKO
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(380).duration(700)} style={[styles.subtitle, { color: colors.textSecondary }]}>
          Your style journey starts here.
        </Animated.Text>
        <Animated.Text entering={FadeInDown.delay(560).duration(700)} style={[styles.tagline, { color: colors.textMuted }]}>
          Discover. Explore. Express.
        </Animated.Text>
      </View>

      <Animated.View entering={FadeInDown.delay(740).duration(700)} style={styles.footer}>
        <PressableScale
          onPress={() => router.replace('/home')}
          accessibilityRole="button"
          accessibilityLabel="Start exploring SLICKO"
          style={[styles.cta, { backgroundColor: colors.accent }]}
        >
          <Text style={styles.ctaText}>Start Exploring</Text>
        </PressableScale>
      </Animated.View>
    </View>
  );
}

const LOGO_HEIGHT = 64;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 32,
  },
  logoWrap: { alignItems: 'center' },
  logo: { height: LOGO_HEIGHT, width: LOGO_HEIGHT * LOGO_RATIO },
  wordmark: {
    marginTop: 10,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 6,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: {
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 14,
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  tagline: {
    marginTop: 36,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 3,
    textAlign: 'center',
  },
  footer: { height: LOGO_HEIGHT + 24, justifyContent: 'center' },
  cta: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
});
