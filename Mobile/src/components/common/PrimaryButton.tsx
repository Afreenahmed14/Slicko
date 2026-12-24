import { ActivityIndicator, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

import { useTheme } from '../../theme/theme';
import { PressableScale } from './PressableScale';

type Props = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'solid' | 'outline';
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

/** Pill button matching the existing EmptyState / LocationSheet buttons (solid accent). */
export function PrimaryButton({ label, onPress, loading, disabled, variant = 'solid', style, accessibilityHint }: Props) {
  const { colors, typography } = useTheme();
  const inactive = disabled || loading;
  const outline = variant === 'outline';
  return (
    <PressableScale
      onPress={inactive ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      style={[
        styles.btn,
        outline ? { borderColor: colors.accent, borderWidth: 1.5 } : { backgroundColor: colors.accent },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? colors.accent : colors.onAccent} />
      ) : (
        <Text style={[typography.heading, { fontSize: 15, color: outline ? colors.accent : colors.onAccent }]}>{label}</Text>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({ btn: { height: 50, borderRadius: 25, paddingHorizontal: 24, alignItems: 'center', justifyContent: 'center' } });
