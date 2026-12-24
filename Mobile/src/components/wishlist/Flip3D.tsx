import type { ReactNode } from 'react';
import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeOut, LinearTransition, interpolate, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

/** Wishlist card entrance in 3D: it tips up from the floor (rotateX) with perspective, one after another. Replays when `run` changes. */
export function Flip3D({ index, run, style, children }: { index: number; run: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = 0;
    p.value = withDelay(Math.min(index, 9) * 90, withSpring(1, { damping: 13, stiffness: 95, mass: 0.9 }));
  }, [p, index, run]);
  const anim = useAnimatedStyle(() => ({
    opacity: interpolate(p.value, [0, 0.35, 1], [0, 1, 1]),
    transform: [
      { perspective: 800 },
      { translateY: (1 - p.value) * 56 },
      { rotateX: `${(1 - p.value) * 62}deg` },
      { rotateY: `${(1 - p.value) * (index % 2 ? 14 : -14)}deg` },
      { scale: 0.86 + 0.14 * p.value },
    ],
  }));
  return (
    <Animated.View exiting={FadeOut.duration(180)} layout={LinearTransition.springify().damping(18)} style={[style, anim]}>
      {children}
    </Animated.View>
  );
}
