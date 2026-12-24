import { ReactNode, useContext } from 'react';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';

import { RevealContext } from '../../hooks/useExploreEntrance';

/** Phase 5: subtle staggered fade + slide for each page section. */
export function Reveal({ index, children }: { index: number; children: ReactNode }) {
  const r = useContext(RevealContext);
  const style = useAnimatedStyle(() => {
    if (!r) return {};
    const p = interpolate(r.value, [Math.min(index * 0.06, 0.5), Math.min(index * 0.06, 0.5) + 0.5], [0, 1], Extrapolation.CLAMP);
    return { opacity: p, transform: [{ translateY: (1 - p) * 18 }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}
