import { LinearGradient } from 'expo-linear-gradient';
import { Storefront, Truck } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { CartItem, SellerGroup } from '../../types/cart';
import { formatPrice } from '../../utils/format';
import { CartItemCard } from './CartItemCard';
import { CartReveal } from './CartReveal';

type Props = {
  group: SellerGroup;
  currency: string;
  isPending: (key: string) => boolean;
  onQuantity: (item: CartItem, qty: number) => void;
  onRemove: (item: CartItem) => void;
  onSaveForLater: (item: CartItem) => void;
  /** Global index of this group's first card, for the entry stagger (no effect outside the Cart tab). */
  revealBase?: number;
};

/** One seller's products + that seller's delivery information (estimate, charge, free-delivery progress). */
export function SellerSection({ group, currency, isPending, onQuantity, onRemove, onSaveForLater, revealBase = 0 }: Props) {
  const { colors } = useTheme();
  const { delivery } = group;
  const f = (n: number) => formatPrice(n, currency);
  const toGo = delivery.amountToFreeDelivery ?? 0;
  const threshold = delivery.freeDeliveryThreshold ?? 0;
  const progress = threshold > 0 && toGo > 0 ? Math.min(1, Math.max(0, 1 - toGo / threshold)) : 0;

  return (
    <View style={styles.wrap}>
      <CartReveal index={revealBase}>
        <View style={styles.head}>
          <Storefront size={20} weight="fill" color={colors.accent} />
          <Text accessibilityRole="header" numberOfLines={1} style={[styles.seller, { color: colors.textPrimary }]}>Sold by {group.sellerName}</Text>
        </View>
      </CartReveal>

      <View style={styles.items}>
        {group.items.map((item, idx) => (
          <CartReveal key={item.id} index={revealBase + idx}>
            <CartItemCard item={item} currency={currency} pending={isPending(item.id)} onQuantity={onQuantity} onRemove={onRemove} onSaveForLater={onSaveForLater} />
          </CartReveal>
        ))}
      </View>

      <CartReveal index={revealBase + group.items.length}>
      <View style={[styles.delivery, { backgroundColor: colors.surfaceMuted }]}>
        <View style={styles.dRow}>
          <Truck size={18} weight="duotone" color={colors.accent} />
          <Text style={[styles.dText, { color: colors.textPrimary }]} numberOfLines={2}>
            {delivery.estimatedDelivery ?? 'Delivery date shown at checkout'}
          </Text>
          <Text style={[styles.dCharge, { color: delivery.charge > 0 ? colors.textPrimary : colors.highlight }]}>{delivery.charge > 0 ? f(delivery.charge) : 'Free delivery'}</Text>
        </View>
        {toGo > 0 ? (
          <View style={{ marginTop: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>Add {f(toGo)} more from this seller for free delivery</Text>
            <View style={[styles.track, { backgroundColor: colors.border }]}>
              <LinearGradient colors={[brand.gradientPink, brand.orange]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
            </View>
          </View>
        ) : null}
      </View>
      </CartReveal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: GUTTER, marginBottom: 18 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  seller: { flex: 1, fontSize: 16, fontWeight: '800' },
  items: { gap: 10 },
  delivery: { marginTop: 10, borderRadius: 14, padding: 12 },
  dRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dText: { flex: 1, fontSize: 13, fontWeight: '600' },
  dCharge: { fontSize: 13, fontWeight: '800' },
  track: { height: 5, borderRadius: 3, marginTop: 6, overflow: 'hidden' },
  fill: { height: 5, borderRadius: 3 },
});
