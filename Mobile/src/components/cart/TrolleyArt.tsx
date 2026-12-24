import { memo } from 'react';
import { View } from 'react-native';

import { useTheme } from '../../theme/theme';
import { WHEELS, WHEEL_R } from './cartEntranceMath';
import { TrolleyBack, TrolleyFront, Wheel } from './TrolleyParts';

/** Static, empty trolley (same parts as the animation, so the empty-cart hand-off is seamless). */
export const TrolleyArt = memo(function TrolleyArt({ size }: { size: number }) {
  const { colors } = useTheme();
  const k = size / 160;
  const d = WHEEL_R * 2 * k;
  return (
    <View style={{ width: size, height: (size * 130) / 160 }}>
      <View style={{ position: 'absolute' }}><TrolleyBack size={size} /></View>
      <View style={{ position: 'absolute' }}><TrolleyFront size={size} /></View>
      {WHEELS.map((w) => (
        <View key={w.x} style={{ position: 'absolute', left: (w.x - WHEEL_R) * k, top: (w.y - WHEEL_R) * k }}>
          <Wheel size={d} tire={colors.textPrimary} ring={colors.card} />
        </View>
      ))}
    </View>
  );
});
