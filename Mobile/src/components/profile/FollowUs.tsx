import { useEffect, useState } from 'react';
import { AccessibilityInfo, Image, ImageSourcePropType, Linking, StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';

/**
 * Links come from environment config (nothing hard-coded), like the app's other social links.
 * Each platform has its own small 3D icon in the SLICKO palette (assets/images/social-*.png).
 */
const LINKS: { id: string; label: string; image: ImageSourcePropType; url?: string }[] = [
  { id: 'instagram', label: 'Instagram', image: require('../../assets/images/social-instagram.png'), url: process.env.EXPO_PUBLIC_SOCIAL_INSTAGRAM },
  { id: 'facebook', label: 'Facebook', image: require('../../assets/images/social-facebook.png'), url: process.env.EXPO_PUBLIC_SOCIAL_FACEBOOK },
  { id: 'youtube', label: 'YouTube', image: require('../../assets/images/social-youtube.png'), url: process.env.EXPO_PUBLIC_SOCIAL_YOUTUBE },
  { id: 'linkedin', label: 'LinkedIn', image: require('../../assets/images/social-linkedin.png'), url: process.env.EXPO_PUBLIC_SOCIAL_LINKEDIN },
];

const ICON_W = 40;
const ICON_H = Math.round(ICON_W * (300 / 249));

/** Pops in one after another, then hovers gently. Each icon floats out of step with the others. */
function FloatingIcon({ image, index, still }: { image: ImageSourcePropType; index: number; still: boolean }) {
  const pop = useSharedValue(still ? 1 : 0);
  const y = useSharedValue(0);
  useEffect(() => {
    if (!still) {
      pop.value = withDelay(index * 120, withSpring(1, { damping: 11, stiffness: 150 }));
      y.value = withDelay(700 + index * 250, withRepeat(withSequence(withTiming(-4, { duration: 1300, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1300, easing: Easing.inOut(Easing.sin) })), -1));
    }
    return () => {
      cancelAnimation(pop);
      cancelAnimation(y);
    };
  }, [index, still, pop, y]);
  const anim = useAnimatedStyle(() => ({
    opacity: Math.min(1, pop.value * 1.6),
    transform: [{ translateY: y.value + (1 - pop.value) * 16 }, { scale: 0.5 + pop.value * 0.5 }],
  }));
  return (
    <Animated.View style={anim}>
      <Image source={image} resizeMode="contain" style={{ width: ICON_W, height: ICON_H }} />
    </Animated.View>
  );
}

/** "Follow us on" — Instagram, Facebook, YouTube, LinkedIn. */
export function FollowUs() {
  const { colors, typography } = useTheme();
  const [missing, setMissing] = useState<string | null>(null);
  const [still, setStill] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {});
  }, []);
  const open = (l: (typeof LINKS)[number]) => {
    if (l.url) {
      setMissing(null);
      Linking.openURL(l.url).catch(() => {});
    } else setMissing(l.label);
  };
  return (
    <View style={styles.wrap}>
      <Text accessibilityRole="header" style={[typography.eyebrow, styles.title, { color: colors.textSecondary }]}>Follow us on</Text>
      <View style={styles.row}>
        {LINKS.map((l, i) => (
          <PressableScale key={l.id} scaleTo={0.88} onPress={() => open(l)} accessibilityRole="link" accessibilityLabel={`Follow us on ${l.label}`} hitSlop={6} style={styles.item}>
            <FloatingIcon image={l.image} index={i} still={still} />
          </PressableScale>
        ))}
      </View>
      {missing ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 8, marginLeft: 4 }]}>{missing} link isn’t set up yet.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: GUTTER, marginTop: 22 },
  title: { marginBottom: 10, marginLeft: 4 },
  row: { flexDirection: 'row', gap: 18, marginLeft: 4 },
  item: { paddingVertical: 4 },
});
