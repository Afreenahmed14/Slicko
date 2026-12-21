import { Flask } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { isDevMock } from '../../services/commerce/http';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';

/** Always visible in development-mock mode so mock data can never be mistaken for real data. */
export function DevMockBanner({ note }: { note?: string }) {
  const { colors } = useTheme();
  if (!isDevMock()) return null;
  return (
    <View accessibilityRole="alert" style={[styles.wrap, { backgroundColor: colors.surfaceMuted, borderColor: colors.highlight }]}>
      <Flask size={18} weight="duotone" color={colors.highlight} />
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        <Text style={{ fontWeight: '800', color: colors.textPrimary }}>Development mock data. </Text>
        {note ?? 'No backend is connected (EXPO_PUBLIC_API_BASE_URL is not set).'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 10, alignItems: 'center', marginHorizontal: GUTTER, marginBottom: 12, padding: 10, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed' },
  text: { flex: 1, fontSize: 12, lineHeight: 16 },
});
