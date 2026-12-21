import { router } from 'expo-router';
import { ArrowRight } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GUTTER } from '../../theme/spacing';
import { useGlobalHeaderMetrics } from '../header/GlobalHeader';
import { useTheme } from '../../theme/theme';

export function CartHeader({ itemCount }: { itemCount: number }) {
  const { colors, typography } = useTheme();
  const { contentTop } = useGlobalHeaderMetrics();
  return (
    <View style={[styles.row, { paddingTop: contentTop }]}>
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={[typography.display, { color: colors.textPrimary, fontSize: 27, lineHeight: 32 }]}>My Shopping Bag</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13.5, marginTop: 2 }}>{itemCount === 0 ? 'No items yet' : `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}</Text>
      </View>
      <Pressable onPress={() => router.navigate('/home')} hitSlop={10} accessibilityRole="link" accessibilityLabel="Continue shopping" style={styles.link}>
        <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 14 }}>Continue Shopping</Text>
        <ArrowRight size={15} weight="bold" color={colors.accent} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingHorizontal: GUTTER, paddingBottom: 16 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingBottom: 4 },
});
