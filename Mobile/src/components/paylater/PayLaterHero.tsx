import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { SlideShow3D } from './SlideShow3D';

/**
 * Top card of the PayLater page: brand-navy, with the brand gradient as a thin top edge and soft glows.
 * Navy in both light and dark mode, so the 3D scenes always sit on the same backdrop.
 */
export function PayLaterHero({ width }: { width: number }) {
  const { typography } = useTheme();
  const inner = width - 4;
  return (
    <View style={[styles.card, { width }]}>
      <LinearGradient colors={[brand.blue, brand.purple, brand.gradientPink, brand.orange, brand.yellow]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.edge} />
      <LinearGradient colors={[brand.purple + '55', 'transparent']} start={{ x: 1, y: 0 }} end={{ x: 0.3, y: 0.6 }} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <LinearGradient colors={['transparent', brand.gradientPink + '33']} start={{ x: 0.4, y: 0.5 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} pointerEvents="none" />
      <View style={styles.head} accessible accessibilityRole="header" accessibilityLabel="Shop now, pay later with SLICKO">
        <View style={styles.pill}><Text style={styles.pillText}>✦  SLICKO PAYLATER</Text></View>
        <Text style={[typography.display, styles.h1]}>Shop now,{'\n'}pay later.</Text>
        <Text style={styles.sub}>Buy what you love today and settle the bill on its due date.</Text>
      </View>
      <SlideShow3D width={inner} onDark />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignSelf: 'center', borderRadius: 28, backgroundColor: brand.navy, overflow: 'hidden', paddingBottom: 6 },
  edge: { height: 4 },
  head: { paddingHorizontal: GUTTER, paddingTop: 22, paddingBottom: 4 },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: '#FFFFFF14', borderWidth: 1, borderColor: '#FFFFFF26' },
  pillText: { color: brand.yellow, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  h1: { color: '#FFFFFF', fontSize: 36, lineHeight: 42, marginTop: 14 },
  sub: { color: '#B7B9C5', fontSize: 14, lineHeight: 20, marginTop: 8, maxWidth: 300 },
});
