import { router } from 'expo-router';
import { ShoppingBag } from 'phosphor-react-native';
import { useEffect, useRef } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import { formatBadge, useCartCount } from '../../hooks/useCartCount';
import { usePalette } from '../profile/usePalette';
import { PressableScale } from '../common/PressableScale';

/** Header bag icon with the real cart count; the badge bumps whenever an item is added. */
export function BagButton() {
  const s = usePalette();
  const count = useCartCount();
  const k = useSharedValue(1);
  const prev = useRef(count);
  useEffect(() => {
    if (count > prev.current) k.value = withSequence(withSpring(1.5, { damping: 5, stiffness: 420 }), withSpring(1, { damping: 9 }));
    prev.current = count;
  }, [count, k]);
  const bump = useAnimatedStyle(() => ({ transform: [{ scale: k.value }] }));
  return (
    <PressableScale onPress={() => router.navigate('/cart')} accessibilityRole="button" accessibilityLabel={count ? `Bag, ${count} items` : 'Bag'} hitSlop={8} style={styles.btn}>
      <ShoppingBag size={26} color={s.textPrimary} />
      {count > 0 ? (
        <Animated.View style={[styles.badge, { backgroundColor: s.accent }, bump]}>
          <Text style={styles.badgeText}>{formatBadge(count)}</Text>
        </Animated.View>
      ) : null}
    </PressableScale>
  );
}
const styles = StyleSheet.create({
  btn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 2, right: 0, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '800' },
});
