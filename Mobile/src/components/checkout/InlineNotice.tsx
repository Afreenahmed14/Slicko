import { Info, WifiSlash, X } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useIsOffline } from '../../hooks/useNetworkStatus';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';

/** Dismissible error/notice strip (e.g. a failed quantity update). */
export function InlineNotice({ message, onDismiss }: { message: string | null; onDismiss?: () => void }) {
  const { colors } = useTheme();
  if (!message) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.wrap, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
      <Info size={18} weight="fill" color={colors.accent} />
      <Text style={[styles.text, { color: colors.textPrimary }]}>{message}</Text>
      {onDismiss ? (
        <Pressable onPress={onDismiss} hitSlop={10} accessibilityRole="button" accessibilityLabel="Dismiss message">
          <X size={16} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** Shown while the device reports no connection. */
export function OfflineBanner() {
  const { colors } = useTheme();
  const offline = useIsOffline();
  if (!offline) return null;
  return (
    <View accessibilityRole="alert" style={[styles.wrap, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
      <WifiSlash size={18} color={colors.textSecondary} />
      <Text style={[styles.text, { color: colors.textSecondary }]}>You’re offline. Changes will work again once you’re connected.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: GUTTER, marginBottom: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  text: { flex: 1, fontSize: 13, lineHeight: 18 },
});
