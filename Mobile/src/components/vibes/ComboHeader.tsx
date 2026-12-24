import { router } from 'expo-router';
import { CaretLeft, Heart, ShareNetwork } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect } from 'react';

import { PressableScale } from '../common/PressableScale';
import { buzz, serif } from './vibesUi';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';

function Action({ icon: I, label, onPress, active, weight }: { icon: Icon; label: string; onPress: () => void; active?: boolean; weight?: 'regular' | 'fill' }) {
  const { colors } = useTheme();
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <PressableScale
      onPress={() => { buzz(); s.set(withSequence(withSpring(1.3, { damping: 7, stiffness: 420 }), withSpring(1, { damping: 11 }))); onPress(); }}
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={active === undefined ? undefined : { selected: active }} hitSlop={6}
      style={[styles.btn, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Animated.View style={anim}><I size={21} weight={weight ?? 'regular'} color={active ? colors.accent : colors.textPrimary} /></Animated.View>
    </PressableScale>
  );
}

type Props = { title: string; saved?: boolean; onWishlist?: () => void; onShare?: () => void; scrolled?: boolean; onHeight?: (h: number) => void };

/** Clean navigation header: back · title · wishlist · share. A hairline fades in once content scrolls beneath it. */
export function ComboHeader({ title, saved, onWishlist, onShare, scrolled, onHeight }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const line = useSharedValue(0);
  useEffect(() => { line.set(withTiming(scrolled ? 1 : 0, { duration: 160 })); }, [scrolled, line]);
  const lineStyle = useAnimatedStyle(() => ({ opacity: line.value }));
  return (
    <View onLayout={(e) => onHeight?.(e.nativeEvent.layout.height)} style={{ paddingTop: insets.top + 8, alignItems: 'center' }}>
    <View style={styles.header}>
      <PressableScale onPress={() => (router.canGoBack() ? router.back() : router.replace('/vibes'))} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={6} style={[styles.btn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <CaretLeft size={21} color={colors.textPrimary} />
      </PressableScale>
      <Text numberOfLines={1} accessibilityRole="header" style={[styles.title, { color: colors.textPrimary, fontFamily: serif }]}>{title}</Text>
      {onWishlist ? <Action icon={Heart} weight={saved ? 'fill' : 'regular'} active={!!saved} label={saved ? 'Remove outfit from wishlist' : 'Add outfit to wishlist'} onPress={onWishlist} /> : null}
      {onShare ? <Action icon={ShareNetwork} label="Share outfit" onPress={onShare} /> : null}
    </View>
      <Animated.View pointerEvents="none" style={[styles.line, { backgroundColor: colors.border }, lineStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { width: '100%', maxWidth: 560, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: GUTTER, paddingBottom: 10 },
  btn: { width: 42, height: 42, borderRadius: 21, borderWidth: StyleSheet.hairlineWidth * 2, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, fontWeight: '700', letterSpacing: -0.2 },
  line: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth * 2 },
});
