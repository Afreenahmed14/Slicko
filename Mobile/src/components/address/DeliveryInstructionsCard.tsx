import { StyleSheet, Text, TextInput, View } from 'react-native';

import { checkoutActions, checkoutSession } from '../../hooks/useCheckout';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { DeliveryInstructionPreset } from '../../types/address';
import { PressableScale } from '../common/PressableScale';

const PRESETS: { id: DeliveryInstructionPreset; label: string }[] = [
  { id: 'call_before', label: 'Call before delivery' },
  { id: 'leave_at_door', label: 'Leave at door' },
  { id: 'security_reception', label: 'Deliver to security / reception' },
];

/** Optional delivery instructions (stored in the checkout session and sent with the order). */
export function DeliveryInstructionsCard() {
  const { colors, typography } = useTheme();
  const s = checkoutSession.use();
  return (
    <View style={styles.wrap}>
      <Text accessibilityRole="header" style={[typography.heading, { color: colors.textPrimary }]}>Delivery instructions <Text style={{ color: colors.textMuted, fontWeight: '500', fontSize: 13 }}>(optional)</Text></Text>
      <View style={styles.chips}>
        {PRESETS.map((p) => {
          const on = s.presets.includes(p.id);
          return (
            <PressableScale
              key={p.id}
              onPress={() => checkoutActions.togglePreset(p.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              style={[styles.chip, on ? { backgroundColor: colors.accent } : { backgroundColor: colors.surfaceMuted }]}
            >
              <Text style={{ color: on ? colors.onAccent : colors.textPrimary, fontSize: 13, fontWeight: '700' }}>{p.label}</Text>
            </PressableScale>
          );
        })}
      </View>
      <TextInput
        value={s.customInstruction}
        onChangeText={(t) => checkoutActions.setCustomInstruction(t.slice(0, 200))}
        placeholder="Add a note for the delivery partner"
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={200}
        accessibilityLabel="Custom delivery instructions"
        style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border }]}
      />
      <Text style={{ color: colors.textMuted, fontSize: 11.5, alignSelf: 'flex-end', marginTop: 4 }}>{s.customInstruction.length}/200</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: GUTTER, marginTop: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { paddingHorizontal: 14, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  input: { marginTop: 12, minHeight: 72, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, paddingTop: 12, fontSize: 14, textAlignVertical: 'top' },
});
