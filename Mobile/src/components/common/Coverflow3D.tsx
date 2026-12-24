import { ReactElement, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Extrapolation, interpolate, SharedValue, useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue } from 'react-native-reanimated';

import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';

const GAP = 6;

/** One slide: the further it is from the centre, the more it turns away, shrinks and fades. */
function Slide({ index, x, step, width, reduced, children }: { index: number; x: SharedValue<number>; step: number; width: number; reduced: boolean; children: ReactElement }) {
  const style = useAnimatedStyle(() => {
    const d = (x.value - index * step) / step; // 0 = centred, ±1 = one slide away
    const a = Math.abs(d);
    return {
      opacity: interpolate(a, [0, 1, 2], [1, 0.7, 0.35], Extrapolation.CLAMP),
      transform: [
        { perspective: 900 },
        { translateX: reduced ? 0 : d * step * 0.16 },
        { rotateY: `${reduced ? 0 : interpolate(d, [-1, 0, 1], [48, 0, -48], Extrapolation.CLAMP)}deg` },
        { scale: interpolate(a, [0, 1, 2], [1, 0.86, 0.78], Extrapolation.CLAMP) },
      ],
    };
  });
  return <Animated.View style={[{ width, marginRight: GAP }, style]}>{children}</Animated.View>;
}

/**
 * 3D carousel: swipe sideways and the cards swing past like a cover-flow. The centred card is full size;
 * its neighbours turn away in 3D. Works for any list; `render` draws one card.
 */
export function Coverflow3D<T>({ data, keyOf, render, widthRatio = 0.7, maxWidth = 300 }: { data: T[]; keyOf: (t: T) => string; render: (t: T, index: number) => ReactElement; widthRatio?: number; maxWidth?: number }) {
  const { width: W } = useWindowDimensions();
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const itemW = Math.min(W * widthRatio, maxWidth);
  const step = itemW + GAP;
  const side = (W - itemW) / 2;
  const x = useSharedValue(0);
  const [at, setAt] = useState(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    x.value = e.contentOffset.x;
  });
  return (
    <View>
      <Animated.FlatList
        horizontal
        data={data}
        keyExtractor={keyOf}
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / step))}
        contentContainerStyle={{ paddingHorizontal: side, paddingVertical: 12 }}
        renderItem={({ item, index }) => (
          <Slide index={index} x={x} step={step} width={itemW} reduced={reduced}>
            {render(item, index)}
          </Slide>
        )}
      />
      {data.length > 1 && data.length <= 10 ? (
        <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {data.map((_d, i) => (
            <View key={i} style={[styles.dot, i === at ? { width: 18, backgroundColor: brand.gradientPink } : { backgroundColor: colors.border }]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, paddingTop: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
