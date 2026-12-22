import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Extrapolation, interpolate, SharedValue, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { elevation, useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { SimilarIcon } from '../common/SimilarIcon';

const FOLDED = 38;
const OPEN = 150;

/**
 * "More Like This" pill (white, [+] frame icon) that sits on a product photo. It starts open, then folds down to
 * just the icon after a few seconds or as soon as the page scrolls — the way Meesho and Myntra do it.
 * Give it either `scrolled` (JS state) or `scrollY` (a reanimated scroll value).
 */
export function MoreLikeThis({ onPress, scrolled, scrollY, style }: { onPress: () => void; scrolled?: boolean; scrollY?: SharedValue<number>; style?: object }) {
  const theme = useTheme();
  const { colors } = theme;
  const reduced = useReducedMotion();
  const auto = useSharedValue(reduced ? 1 : 0);
  const flag = useSharedValue(0);
  useEffect(() => {
    if (!reduced) auto.value = withDelay(3200, withTiming(1, { duration: 350 }));
  }, [reduced, auto]);
  useEffect(() => {
    flag.value = withTiming(scrolled ? 1 : 0, { duration: 250 });
  }, [scrolled, flag]);

  const fold = (): number => {
    'worklet';
    const s = scrollY ? interpolate(scrollY.value, [0, 60], [0, 1], Extrapolation.CLAMP) : 0;
    return Math.max(auto.value, flag.value, s);
  };
  const pill = useAnimatedStyle(() => ({ width: FOLDED + (1 - fold()) * (OPEN - FOLDED) }));
  const label = useAnimatedStyle(() => ({ opacity: 1 - fold() }));

  return (
    <PressableScale onPress={onPress} scaleTo={0.94} accessibilityRole="button" accessibilityLabel="More like this" hitSlop={6} style={style}>
      <Animated.View style={[styles.pill, elevation(theme, 1), { backgroundColor: colors.surface, borderColor: colors.border }, pill]}>
        <SimilarIcon size={20} color={colors.textPrimary} />
        <Animated.Text numberOfLines={1} style={[styles.text, { color: colors.textPrimary }, label]}>More Like This</Animated.Text>
      </Animated.View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  pill: { height: FOLDED, borderRadius: FOLDED / 2, borderWidth: StyleSheet.hairlineWidth * 2, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, overflow: 'hidden' },
  text: { fontSize: 14, fontWeight: '600' },
});
