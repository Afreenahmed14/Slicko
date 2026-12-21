import { TShirt } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { CartItem } from '../../types/cart';
import { formatPrice } from '../../utils/format';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from '../home/ArtImage';

type Props = { items: CartItem[]; currency: string; isPending: (key: string) => boolean; onMove: (i: CartItem) => void; onRemove: (i: CartItem) => void };

export function SavedForLater({ items, currency, isPending, onMove, onRemove }: Props) {
  const { colors, typography } = useTheme();
  if (!items.length) return null;
  return (
    <View style={styles.wrap}>
      <Text accessibilityRole="header" style={[typography.heading, { color: colors.textPrimary, marginBottom: 10 }]}>Saved for later ({items.length})</Text>
      <View style={{ gap: 10 }}>
        {items.map((i) => (
          <View key={i.id} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border, opacity: isPending(i.id) ? 0.6 : 1 }]}>
            <ArtImage image={i} icon={TShirt} label={i.name} style={styles.img} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={1} style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 14 }}>{i.name}</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join('  |  ')}</Text>
              <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14, marginTop: 3 }}>{formatPrice(i.price, currency)}</Text>
            </View>
            <View style={{ gap: 6, alignItems: 'flex-end' }}>
              <PressableScale onPress={() => onMove(i)} disabled={isPending(i.id)} accessibilityRole="button" accessibilityLabel={`Move ${i.name} to bag`} style={[styles.move, { borderColor: colors.accent }]}>
                <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 12.5 }}>Move to bag</Text>
              </PressableScale>
              <Text onPress={() => onRemove(i)} accessibilityRole="button" accessibilityLabel={`Remove ${i.name}`} style={{ color: colors.textMuted, fontSize: 12, fontWeight: '600', padding: 4 }}>Remove</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: GUTTER, marginBottom: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth * 2 },
  img: { width: 56, height: 70, borderRadius: 10 },
  move: { height: 32, paddingHorizontal: 14, borderRadius: 16, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
