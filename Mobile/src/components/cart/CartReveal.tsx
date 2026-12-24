import { ReactNode, useContext } from 'react';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { RevealContext } from '../../hooks/useExploreEntrance';

/**
 * Scene 4 stagger for real cart content. Same context as Explore's Reveal, but a wider
 * 100 ms-ish step so cards are clearly sequenced. Opacity/translate only → no layout shift.
 */
export function CartReveal({ index, children }: { index: number; children: ReactNode }) {
  const r = useContext(RevealContext);
  const style = useAnimatedStyle(() => {
    if (!r) return {};
    const o = Math.min(index * 0.1, 0.6);
    const p = interpolate(r.value, [o, o + 0.4], [0, 1], Extrapolation.CLAMP);
    return { opacity: p, transform: [{ translateY: (1 - p) * 16 }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}
