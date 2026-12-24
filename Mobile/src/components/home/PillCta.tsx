import { ArrowRight } from 'phosphor-react-native';
import { StyleSheet, Text } from 'react-native';

import { brand } from '../../theme/colors';
import { PressableScale } from '../common/PressableScale';

/** White pill CTA used on campaign banners. */
export function PillCta({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.btn}>
      <Text style={[styles.text, { color: brand.pink }]}>{label}</Text>
      <ArrowRight size={16} weight="bold" color="#C90062" />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: '#FFFFFF', height: 38, paddingHorizontal: 16, borderRadius: 19 },
  text: { fontSize: 13.5, fontWeight: '700' },
});
