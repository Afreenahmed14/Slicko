import type { Icon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../theme/theme';
import { PressableScale } from './PressableScale';

type Props = {
  icon: Icon;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Shared empty / error state (use `actionLabel` for Retry). */
export function EmptyState({ icon: IconCmp, title, message, actionLabel, onAction }: Props) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.wrap} accessibilityRole="summary">
      <View style={[styles.badge, { backgroundColor: colors.surfaceMuted }]}>
        <IconCmp size={30} color={colors.accent} weight="regular" />
      </View>
      <Text style={[typography.title, styles.title, { color: colors.textPrimary }]}>{title}</Text>
      {message ? <Text style={[typography.body, styles.msg, { color: colors.textSecondary }]}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <PressableScale onPress={onAction} accessibilityRole="button" style={[styles.btn, { backgroundColor: colors.accent }]}>
          <Text style={[typography.heading, { color: colors.onAccent, fontSize: 15 }]}>{actionLabel}</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 32, paddingVertical: 24 },
  badge: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 16, textAlign: 'center' },
  msg: { marginTop: 8, textAlign: 'center' },
  btn: { marginTop: 20, paddingHorizontal: 28, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
});
