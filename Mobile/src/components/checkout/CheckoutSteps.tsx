import { Check } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';

const STEPS = ['Address', 'Summary', 'Payment'];

/** The checkout really is a fixed sequence, so numbering the steps carries information. */
export function CheckoutSteps({ current }: { current: 0 | 1 | 2 }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityLabel={`Step ${current + 1} of ${STEPS.length}: ${STEPS[current]}`}>
      {STEPS.map((label, i) => {
        const done = i < current;
        const on = i <= current;
        return (
          <View key={label} style={styles.step}>
            <View style={[styles.dot, { backgroundColor: on ? colors.accent : colors.surfaceMuted }]}>
              {done ? <Check size={12} weight="bold" color={colors.onAccent} /> : <Text style={{ fontSize: 11, fontWeight: '800', color: on ? colors.onAccent : colors.textMuted }}>{i + 1}</Text>}
            </View>
            <Text style={{ fontSize: 12, fontWeight: i === current ? '800' : '600', color: i === current ? colors.textPrimary : colors.textMuted }}>{label}</Text>
            {i < STEPS.length - 1 ? <View style={[styles.line, { backgroundColor: done ? colors.accent : colors.border }]} /> : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: GUTTER, paddingBottom: 14, paddingTop: 2 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  dot: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, height: 2, borderRadius: 1, marginHorizontal: 4 },
});
