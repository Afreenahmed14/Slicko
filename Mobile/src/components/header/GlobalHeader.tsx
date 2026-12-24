import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { Bell, Heart } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ensureDeviceLocation, useDeliveryLocation } from '../../hooks/useDeliveryLocation';
import { useUnreadNotifications } from '../../hooks/useUnreadNotifications';
import { wishlistStore } from '../../store/persistedSet';
import { elevation, useTheme } from '../../theme/theme';
import { Logo } from '../common/Logo';
import { PressableScale } from '../common/PressableScale';
import { WishlistTarget } from '../wishlist/WishlistFlight';
import { LocationSelector } from './LocationSelector';

/** Floating glass pill: logo row (40) + location row (34) + padding. */
export const GLOBAL_HEADER_H = 92;
const TOP_GAP = 6;
const BELOW_GAP = 10;
const SIDE = 12;
const RADIUS = 30;

/**
 * Single source of truth for the header's footprint. Screens add `contentTop` as top padding so
 * their content starts just below the floating header (and can still scroll underneath it).
 */
export function useGlobalHeaderMetrics() {
  const { top } = useSafeAreaInsets();
  return { top: top + TOP_GAP, height: GLOBAL_HEADER_H, contentTop: top + TOP_GAP + GLOBAL_HEADER_H + BELOW_GAP };
}

function HeaderIcon({ icon: I, label, onPress, filled, dot }: { icon: Icon; label: string; onPress: () => void; filled?: boolean; dot?: boolean }) {
  const { colors } = useTheme();
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={styles.hIcon}>
      <I size={26} weight={filled ? 'fill' : 'regular'} color={filled ? colors.accent : colors.textPrimary} />
      {dot ? <View accessible={false} style={[styles.dot, { backgroundColor: colors.accent, borderColor: colors.surface }]} /> : null}
    </PressableScale>
  );
}

/**
 * Global header — "Floating Glass": translucent, backdrop-blurred rounded container with a
 * subtle white border and soft shadow. Rendered once by the tabs layout, so it is identical on
 * Home, Vibes, Explore, Cart, Profile, Wishlist and Notifications.
 */
export function GlobalHeader() {
  const theme = useTheme();
  const { colors, isDark } = theme;
  const { top } = useGlobalHeaderMetrics();
  const { items: wished } = wishlistStore.use();
  const unread = useUnreadNotifications();
  const { hydrated } = useDeliveryLocation();

  // Detect the delivery area once the saved choice has loaded (asks for permission only the first time).
  useEffect(() => {
    if (hydrated) ensureDeviceLocation();
  }, [hydrated]);

  return (
    <View pointerEvents="box-none" style={[styles.host, { top, left: SIDE, right: SIDE }]}>
      <View style={[styles.shadow, elevation(theme, 2), { backgroundColor: colors.glass }]}>
        <View style={[styles.glass, { borderColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.85)' }]}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <BlurView intensity={60} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.glass }]} />
          </View>
          <View style={styles.logoRow}>
            <Logo width={108} transparent />
            <View style={styles.actions}>
              <WishlistTarget>
                <HeaderIcon
                  icon={Heart}
                  filled={wished.length > 0}
                  label={wished.length ? `Wishlist, ${wished.length} saved` : 'Wishlist'}
                  onPress={() => router.navigate('/wishlist')}
                />
              </WishlistTarget>
              <HeaderIcon
                icon={Bell}
                dot={unread > 0}
                label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
                onPress={() => router.navigate('/notifications')}
              />
            </View>
          </View>
          <LocationSelector />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', zIndex: 30 },
  shadow: { borderRadius: RADIUS },
  glass: { height: GLOBAL_HEADER_H, borderRadius: RADIUS, borderWidth: 1, overflow: 'hidden', paddingHorizontal: 16, paddingTop: 6, paddingBottom: 6, justifyContent: 'space-between' },
  logoRow: { height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', gap: 6 },
  hIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 6, right: 7, width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
});
