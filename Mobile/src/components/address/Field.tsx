import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { useTheme } from '../../theme/theme';

type Props = TextInputProps & { label: string; error?: string | null; optional?: boolean };

/** Labelled text input with inline validation message. */
export function Field({ label, error, optional, style, ...rest }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        {label}
        {optional ? <Text style={{ color: colors.textMuted, fontWeight: '500' }}> (optional)</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={label}
        style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: error ? colors.accent : colors.border }, style]}
        {...rest}
      />
      {error ? <Text accessibilityLiveRegion="polite" style={[styles.err, { color: colors.accent }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  input: { minHeight: 48, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontSize: 15 },
  err: { fontSize: 12, marginTop: 5, fontWeight: '600' },
});
