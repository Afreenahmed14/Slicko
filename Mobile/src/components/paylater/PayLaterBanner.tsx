import { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { brand } from '../../theme/colors';

const H = 62;
const SCALLOP = 9;

/** Gradient strip with a wavy (scalloped) bottom edge. The shape itself is the colour, so it sits on any background. */
export function PayLaterBanner({ width, text }: { width: number; text: string }) {
  const g = useId().replace(/\W/g, '');
  const n = Math.max(6, Math.round(width / 22));
  const w = width / n;
  let d = `M0 0 H${width} V${H - SCALLOP}`;
  for (let i = n; i >= 1; i--) d += ` A${w / 2} ${SCALLOP} 0 0 1 ${(i - 1) * w} ${H - SCALLOP}`;
  d += ' Z';
  return (
    <View style={{ width, height: H }} accessible accessibilityRole="header" accessibilityLabel={text}>
      <Svg width={width} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={g} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={brand.pink} />
            <Stop offset="0.5" stopColor={brand.gradientPink} />
            <Stop offset="1" stopColor={brand.orange} />
          </LinearGradient>
        </Defs>
        <Path d={d} fill={`url(#${g})`} />
      </Svg>
      <View style={styles.row}>
        <Text style={styles.star}>✦</Text>
        <Text style={styles.text}>{text}</Text>
        <Text style={styles.star}>✦</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', left: 0, right: 0, top: 0, height: H - SCALLOP, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  text: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  star: { color: brand.yellow, fontSize: 14 },
});
