import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { Bell, Heart } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { Extrapolation, interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme/theme';
import { wishlistStore } from '../../store/persistedSet';
import { WishlistTarget } from '../wishlist/WishlistFlight';
import { PressableScale } from '../common/PressableScale';
import { Logo } from '../common/Logo';
import { LocationSelector } from './LocationSelector';
import { SearchBar } from './SearchBar';

/** Collapsible part (logo row + location). The search row below it stays pinned. */
export const TOP_BLOCK_H = 88;
export const SEARCH_ROW_H = 70;

export const useHomeHeaderHeight = () => useSafeAreaInsets().top + TOP_BLOCK_H + SEARCH_ROW_H;

type Props = { scrollY: SharedValue<number> };

export function HeaderIcon({ icon: I, label, onPress, dot }: { icon: typeof Bell; label: string; onPress: () => void; dot?: boolean }) {
  const { colors } = useTheme();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={styles.hIcon}>
      <I size={30} weight="regular" color={colors.textPrimary} />
      {dot ? <View style={[styles.dot, { backgroundColor: colors.accent, borderColor: colors.canvasTop }]} /> : null}
    </PressableScale>
  );
}

/**
 * Editorial header. On scroll the logo/location block slides away and the
 * search row sticks under the status bar over a glass background.
 */
export function HomeHeader({ scrollY }: Props) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { items: wished } = wishlistStore.use();
  const total = insets.top + TOP_BLOCK_H + SEARCH_ROW_H;
  const tint = isDark ? 'dark' : 'light';

  const container = useAnimatedStyle(() => ({
    transform: [{ translateY: -Math.min(Math.max(scrollY.value, 0), TOP_BLOCK_H) }],
  }));
  const topBlock = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, TOP_BLOCK_H * 0.7], [1, 0], Extrapolation.CLAMP),
  }));
  const solid = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, TOP_BLOCK_H], [1, 0.78], Extrapolation.CLAMP),
  }));
  const blur = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, TOP_BLOCK_H], [0, 1], Extrapolation.CLAMP),
  }));
  const line = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [TOP_BLOCK_H * 0.5, TOP_BLOCK_H], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <>
      <Animated.View pointerEvents="box-none" style={[styles.container, { height: total }, container]}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.canvasTop }, solid]} />
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, blur]}>
          <BlurView intensity={70} tint={tint} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[styles.hairline, { backgroundColor: colors.border }, line]} />

        <View style={{ paddingTop: insets.top }}>
          <Animated.View style={[styles.top, topBlock]}>
            <View style={styles.logoRow}>
              <Logo width={132} transparent />
              <View style={styles.actions}>
                <WishlistTarget>
                  <HeaderIcon icon={Heart} label={wished.length ? `Wishlist, ${wished.length} saved` : 'Wishlist'} dot={wished.length > 0} onPress={() => router.navigate('/wishlist')} />
                </WishlistTarget>
                <HeaderIcon icon={Bell} label="Notifications" onPress={() => router.push('/notifications')} />
              </View>
            </View>
            <LocationSelector />
          </Animated.View>
          <View style={styles.search}>
            <SearchBar />
          </View>
        </View>
      </Animated.View>

      {/* Status-bar scrim: keeps the clock/battery legible once the header has slid up. */}
      <Animated.View pointerEvents="none" style={[styles.scrim, { height: insets.top }, blur]}>
        <BlurView intensity={70} tint={tint} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.glass }]} />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20 },
  top: { height: TOP_BLOCK_H, paddingHorizontal: 20, paddingTop: 4, justifyContent: 'space-between', paddingBottom: 6 },
  logoRow: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', gap: 14 },
  hIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 3, right: 3, width: 11, height: 11, borderRadius: 6, borderWidth: 2 },
  search: { height: SEARCH_ROW_H, justifyContent: 'center', paddingBottom: 4 },
  hairline: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth * 2 },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 21 },
});
