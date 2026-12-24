import { Heart } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import { wishlistStore } from '../../store/persistedSet';
import { useWishlistFlight } from '../wishlist/WishlistFlight';
import { useTheme } from '../../theme/theme';

/** Wishlist toggle with spring "pop". Persisted via wishlistStore. */
export function HeartButton({ id, name, size = 28 }: { id: string; name: string; size?: number }) {
  const { colors } = useTheme();
  const { items } = wishlistStore.use();
  const saved = items.includes(id);
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const flight = useWishlistFlight();

  return (
    <>
    <Pressable
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      accessibilityState={{ selected: saved }}
      onPress={() => {
        const adding = !saved;
        wishlistStore.toggle(id);
        if (adding) flight.play(); // heart flies to the wishlist icon
        s.value = withSequence(withSpring(1.35, { damping: 6, stiffness: 400 }), withSpring(1, { damping: 10 }));
      }}
      style={[styles.btn, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <View ref={flight.sourceRef} collapsable={false}>
        <Animated.View style={anim}>
          <Heart size={size * 0.6} weight={saved ? 'fill' : 'regular'} color={colors.accent} />
        </Animated.View>
      </View>
    </Pressable>
    {flight.layer}
    </>
  );
}

const styles = StyleSheet.create({ btn: { backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' } });
