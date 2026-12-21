import { Compass, House, PlayCircle, ShoppingBag, User } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { ComponentProps, memo, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { CartBadge } from '../cart/CartBadge';
import { useCartCount } from '../../hooks/useCartCount';
import { TAB_CENTER_OVERHANG, TAB_PILL_HEIGHT, useTabBarMetrics } from '../../hooks/useTabBarMetrics';
import { brand } from '../../theme/colors';
import { elevation, useTheme } from '../../theme/theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

type TabDef = { label: string; icon: Icon };
/** Route name → presentation. Order is defined by the <Tabs.Screen> order in the layout. */
const TABS: Record<string, TabDef> = {
  home: { label: 'Home', icon: House },
  vibes: { label: 'Vibes', icon: PlayCircle },
  explore: { label: 'Explore', icon: Compass },
  cart: { label: 'Cart', icon: ShoppingBag },
  profile: { label: 'Profile', icon: User },
};
/** The raised centre item. Wishlist and Notifications are reached from the header, not the bar. */
const CENTER_ROUTE = 'explore';
/** Brand orange gradient (pink → orange → yellow): no blue/purple in navigation. */
const CENTER_GRADIENT = [brand.gradientPink, brand.orange, brand.yellow] as const;

const CENTER_SIZE = 62;
const SPRING = { damping: 13, stiffness: 240, mass: 0.7 };

type ItemProps = { badge?: number; def: TabDef; focused: boolean; onPress: () => void; onLongPress: () => void; a11yIndex: string };

const RegularTab = memo(function RegularTab({ badge, def, focused, onPress, onLongPress, a11yIndex }: ItemProps) {
  const { colors, typography } = useTheme();
  const lift = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    lift.value = withSpring(focused ? 1 : 0, SPRING);
  }, [focused, lift]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -5 * lift.value }, { scale: 1 + 0.14 * lift.value }],
  }));
  const dotStyle = useAnimatedStyle(() => ({ opacity: lift.value, transform: [{ scale: lift.value }] }));

  const IconCmp = def.icon;
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={`${def.label}, tab ${a11yIndex}`}
      style={styles.item}
    >
      <Animated.View style={iconStyle}>
        <IconCmp size={25} weight={focused ? 'bold' : 'regular'} color={focused ? colors.accent : colors.textMuted} />
        {badge ? <CartBadge count={badge} /> : null}
      </Animated.View>
      <Text style={[typography.tabLabel, { color: focused ? colors.accent : colors.textMuted, marginTop: 3 }]}>{def.label}</Text>
      <Animated.View style={[styles.dot, { backgroundColor: colors.accent }, dotStyle]} />
    </Pressable>
  );
});

/** Raised centre button — brand orange gradient. */
const CenterTab = memo(function CenterTab({ def, focused, onPress, onLongPress, a11yIndex }: ItemProps) {
  const { colors, typography } = useTheme();
  const s = useSharedValue(1);
  const lift = useSharedValue(focused ? 1 : 0);
  useEffect(() => {
    lift.value = withSpring(focused ? 1 : 0, SPRING);
  }, [focused, lift]);

  const btn = useAnimatedStyle(() => ({
    transform: [{ translateY: -3 * lift.value }, { scale: s.value * (1 + 0.06 * lift.value) }],
  }));

  const IconCmp = def.icon;
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => (s.value = withSpring(0.92, { damping: 16, stiffness: 420 }))}
      onPressOut={() => (s.value = withSpring(1, SPRING))}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={`${def.label}, tab ${a11yIndex}`}
      style={styles.centerSlot}
    >
      {/* Outer view owns shadow + animation; inner view clips the gradient to a circle. */}
      <Animated.View style={[styles.centerBtn, { shadowColor: colors.accent }, btn]}>
        <View style={[styles.centerClip, { borderColor: colors.pill }]}>
          <LinearGradient
            colors={CENTER_GRADIENT}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <IconCmp size={26} weight="bold" color="#FFFFFF" />
        </View>
      </Animated.View>
      <Text style={[typography.tabLabel, styles.centerLabel, { color: focused ? colors.accent : colors.textMuted }]}>{def.label}</Text>
    </Pressable>
  );
});

export function FloatingTabBar({ state, descriptors: _descriptors, emitter, navigateToTab }: TabBarProps) {
  const theme = useTheme();
  const { colors } = theme;
  const { pillHeight, sideMargin, bottomOffset } = useTabBarMetrics();
  const cartCount = useCartCount();

  const routes = state.routes.filter((r) => TABS[r.name]);

  const itemProps = (route: (typeof routes)[number], i: number): ItemProps => {
    const focused = state.routes[state.index]?.key === route.key;
    return {
      badge: route.name === 'cart' ? cartCount : undefined,
      def: TABS[route.name],
      focused,
      a11yIndex: `${i + 1} of ${routes.length}`,
      onPress: () => {
        const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
        if (!focused && !event.defaultPrevented) {
          if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
          navigateToTab(route.key);
        }
      },
      onLongPress: () => emitter.emit({ type: 'tabLongPress', target: route.key }),
    };
  };

  return (
    // Host is tall enough to contain the raised centre button, so it stays tappable on Android.
    <View
      pointerEvents="box-none"
      style={[styles.host, { bottom: bottomOffset, left: sideMargin, right: sideMargin, height: pillHeight + TAB_CENTER_OVERHANG }]}
    >
      <View
        accessibilityRole="tablist"
        style={[styles.pill, elevation(theme, 3), { height: pillHeight, backgroundColor: colors.pill, borderColor: colors.border }]}
      >
        {routes.map((route, i) =>
          route.name === CENTER_ROUTE ? (
            <View key={route.key} style={styles.item} /> // spacer under the raised button
          ) : (
            <RegularTab key={route.key} {...itemProps(route, i)} />
          ),
        )}
      </View>
      {routes.map((route, i) =>
        route.name === CENTER_ROUTE ? (
          <View key={route.key} pointerEvents="box-none" style={styles.centerOverlay}>
            <CenterTab {...itemProps(route, i)} />
          </View>
        ) : null,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute' },
  centerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center' },
  pill: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 33,
    borderWidth: StyleSheet.hairlineWidth * 2,
    paddingHorizontal: 6,
  },
  item: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', bottom: 6, width: 4, height: 4, borderRadius: 2 },
  centerSlot: { width: 84, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  centerBtn: {
    width: CENTER_SIZE,
    height: CENTER_SIZE,
    borderRadius: CENTER_SIZE / 2,
    // lifts the button so exactly TAB_CENTER_OVERHANG px sit above the pill
    marginBottom: TAB_PILL_HEIGHT + TAB_CENTER_OVERHANG - CENTER_SIZE,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  centerClip: {
    flex: 1,
    borderRadius: CENTER_SIZE / 2,
    borderWidth: 5, // ring in pill colour "cuts" the button out of the pill
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: { position: 'absolute', bottom: 6 },
});
