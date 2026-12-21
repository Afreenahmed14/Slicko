import { Heart } from 'phosphor-react-native';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import { wishlistStore } from '../../store/persistedSet';
import { useTheme } from '../../theme/theme';

/** Wishlist toggle with spring "pop". Persisted via wishlistStore. */
export function HeartButton({ id, name, size = 28 }: { id: string; name: string; size?: number }) {
  const { colors } = useTheme();
  const { items } = wishlistStore.use();
  const saved = items.includes(id);
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));

  return (
    <Pressable
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      accessibilityState={{ selected: saved }}
      onPress={() => {
        wishlistStore.toggle(id);
        s.value = withSequence(withSpring(1.35, { damping: 6, stiffness: 400 }), withSpring(1, { damping: 10 }));
      }}
      style={[styles.btn, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <Animated.View style={anim}>
        <Heart size={size * 0.6} weight={saved ? 'fill' : 'regular'} color={colors.accent} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({ btn: { backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' } });
