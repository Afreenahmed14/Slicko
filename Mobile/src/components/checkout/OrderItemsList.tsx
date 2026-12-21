import { Storefront, TShirt, Truck } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import type { SellerGroup } from '../../types/cart';
import { formatPrice } from '../../utils/format';
import { ArtImage } from '../home/ArtImage';

/** Read-only seller-wise product groups (Order Summary + Order Confirmation). */
export function OrderItemsList({ sellers, currency }: { sellers: SellerGroup[]; currency: string }) {
  const theme = useTheme();
  const { colors } = theme;
  return (
    <View style={{ gap: 14 }}>
      {sellers.map((g) => (
        <View key={g.sellerId} style={[styles.card, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.head}>
            <Storefront size={18} weight="fill" color={colors.accent} />
            <Text numberOfLines={1} style={{ flex: 1, color: colors.textPrimary, fontWeight: '800', fontSize: 14.5 }}>Sold by {g.sellerName}</Text>
          </View>
          {g.items.map((i) => (
            <View key={i.id} style={styles.item}>
              <ArtImage image={i} icon={TShirt} label={i.name} style={styles.img} />
              <View style={{ flex: 1, minWidth: 0 }}>
                {i.brand ? <Text numberOfLines={1} style={{ color: colors.textMuted, fontSize: 11.5 }}>{i.brand}</Text> : null}
                <Text numberOfLines={2} style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 14, lineHeight: 18 }}>{i.name}</Text>
                <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>
                  {[i.size && `Size ${i.size}`, i.color && `Colour ${i.color}`, `Qty ${i.quantity}`].filter(Boolean).join('  |  ')}
                </Text>
              </View>
              <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14 }}>{formatPrice(i.price * i.quantity, currency)}</Text>
            </View>
          ))}
          <View style={[styles.delivery, { backgroundColor: colors.surfaceMuted }]}>
            <Truck size={17} weight="duotone" color={colors.accent} />
            <Text numberOfLines={2} style={{ flex: 1, color: colors.textPrimary, fontSize: 12.5, fontWeight: '600' }}>{g.delivery.estimatedDelivery ?? 'Delivery estimate unavailable'}</Text>
            <Text style={{ color: g.delivery.charge > 0 ? colors.textPrimary : colors.highlight, fontSize: 12.5, fontWeight: '800' }}>{g.delivery.charge > 0 ? formatPrice(g.delivery.charge, currency) : 'Free'}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth * 2, padding: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  img: { width: 54, height: 68, borderRadius: 10 },
  delivery: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, marginTop: 8 },
});
