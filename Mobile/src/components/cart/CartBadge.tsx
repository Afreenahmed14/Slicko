import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';
import { useEffect, useRef } from 'react';

import { formatBadge } from '../../hooks/useCartCount';
import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';

/** Numeric cart badge: 1…99, then "99+". Renders nothing for an empty cart. */
export function CartBadge({ count, ringColor }: { count: number; ringColor?: string }) {
  const { colors } = useTheme();
  const pop = useSharedValue(1);
  const prev = useRef(count);
  useEffect(() => {
    if (count > prev.current) pop.value = withSequence(withSpring(1.35, { damping: 6, stiffness: 420 }), withSpring(1, { damping: 10 }));
    prev.current = count;
  }, [count, pop]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  if (count <= 0) return null;
  const label = formatBadge(count);
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLabel={`${count} ${count === 1 ? 'item' : 'items'} in bag`}
      style={[styles.badge, { backgroundColor: brand.orange, borderColor: ringColor ?? colors.pill, minWidth: label.length > 1 ? 22 : 18 }, anim]}
    >
      <Text style={styles.text} numberOfLines={1}>{label}</Text>
    </Animated.View>
  );
}
const styles = StyleSheet.create({
  badge: { position: 'absolute', top: -6, right: -10, height: 18, paddingHorizontal: 4, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  text: { color: '#fff', fontSize: 10, fontWeight: '800', lineHeight: 13 },
});
