import { router } from 'expo-router';
import { CaretLeft, Heart, ShareNetwork, ShoppingBag } from 'phosphor-react-native';
import { ComponentRef, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { useCartCount } from '../../hooks/useCartCount';
import { cartUi } from '../../store/cartUi';
import { wishlistStore } from '../../store/persistedSet';
import { useWishlistFlight, WishlistTarget } from '../wishlist/WishlistFlight';
import { useTheme } from '../../theme/theme';
import { CartBadge } from '../cart/CartBadge';

export type HeaderHandle = { measureCart: () => Promise<{ x: number; y: number } | null> };
type Props = { productId: string; name: string; breadcrumb?: string; scrolled: boolean };

const Glass = ({ children, onPress, label, selected }: { children: React.ReactNode; onPress: () => void; label: string; selected?: boolean }) => {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={label} accessibilityState={selected === undefined ? undefined : { selected }} style={[styles.btn, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
      {children}
    </Pressable>
  );
};

export const ProductHeader = forwardRef<HeaderHandle, Props>(function ProductHeader({ productId, name, breadcrumb, scrolled }, ref) {
  const { colors, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const { items } = wishlistStore.use();
  const saved = items.includes(productId);
  const count = useCartCount();
  const { bounce } = cartUi.use();
  const bagRef = useRef<ComponentRef<typeof View>>(null);
  const heart = useSharedValue(1);
  const flight = useWishlistFlight();
  const bag = useSharedValue(1);
  const lastBounce = useRef(bounce);

  useImperativeHandle(ref, () => ({ measureCart: () => new Promise((res) => (bagRef.current ? bagRef.current.measureInWindow((x, y, w, h) => res({ x: x + w / 2, y: y + h / 2 })) : res(null))) }), []);
  useEffect(() => {
    if (bounce !== lastBounce.current) {
      lastBounce.current = bounce;
      bag.value = withSequence(withSpring(1.28, { damping: 5, stiffness: 520 }), withSpring(0.92, { damping: 8 }), withSpring(1, { damping: 10 }));
    }
  }, [bounce, bag]);

  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: heart.value }] }));
  const bagStyle = useAnimatedStyle(() => ({ transform: [{ scale: bag.value }] }));
  const bar = useAnimatedStyle(() => ({}));

  const toggle = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    wishlistStore.toggle(productId);
    if (!saved) flight.play(); // heart pops and flies (or bursts, when no wishlist icon is on this screen)
    heart.value = withSequence(withSpring(1.5, { damping: 4, stiffness: 520 }), withSpring(0.9, { damping: 6 }), withSpring(1, { damping: 10 }));
  };
  const share = () => Share.share({ message: `${name} on SLICKO` }).catch(() => {});

  return (
    <Animated.View pointerEvents="box-none" style={[styles.bar, { paddingTop: insets.top + 6 }, bar]}>
      {scrolled ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.background, opacity: 0.94, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }]} /> : null}
      <View style={styles.row}>
        <Glass onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} label="Go back"><CaretLeft size={20} weight="bold" color={colors.textPrimary} /></Glass>
        <Text numberOfLines={1} style={[typography.caption, { flex: 1, textAlign: 'center', color: colors.textSecondary, marginHorizontal: 8 }]}>{breadcrumb ?? ''}</Text>
        <View style={styles.actions}>
          <Glass onPress={share} label="Share product"><ShareNetwork size={19} color={colors.textPrimary} /></Glass>
          <WishlistTarget>
            <Glass onPress={toggle} label={saved ? 'Remove from wishlist' : 'Add to wishlist'} selected={saved}>
              <View ref={flight.sourceRef} collapsable={false}><Animated.View style={heartStyle}><Heart size={20} weight={saved ? 'fill' : 'regular'} color={saved ? colors.accent : colors.textPrimary} /></Animated.View></View>
            </Glass>
          </WishlistTarget>
          <Glass onPress={() => router.navigate('/cart')} label={`Open bag, ${count} items`}>
            <View ref={bagRef} collapsable={false}>
              <Animated.View style={bagStyle}>
                <ShoppingBag size={20} color={colors.textPrimary} />
                <CartBadge count={count} ringColor={colors.background} />
              </Animated.View>
            </View>
          </Glass>
        </View>
      </View>
      {flight.layer}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 14, paddingBottom: 8, zIndex: 20 },
  row: { flexDirection: 'row', alignItems: 'center' },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth * 2 },
});
