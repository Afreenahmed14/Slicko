import { router } from 'expo-router';
import { CaretRight, MapPin, Package } from 'phosphor-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '../../components/common/PressableScale';
import { ProductImage } from '../../components/profile/ProductImage';
import { addressActions, useAddresses } from '../../hooks/useAddresses';
import { getMyOrders, OrderSummary } from '../../services/profile';
import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import { formatPrice } from '../../utils/format';
import { ListScreen } from './ListScreen';

/** Status → brand colour (no new colours): on the way = orange, delivered = blue, cancelled = pink. */
const STATUS_TONE: Record<OrderSummary['status'], string> = { 'On the way': brand.orange, Delivered: brand.blue, Cancelled: brand.pink };

/** The whole card opens the product; the › on the right says so. */
function OrderRow({ order }: { order: OrderSummary }) {
  const { colors, isDark, typography } = useTheme();
  const { items } = useAddresses();
  const address = items.find((a) => a.isDefault) ?? items[0];
  const tone = STATUS_TONE[order.status];
  const open = () => router.push({ pathname: '/product/[id]', params: { id: order.productId } });

  return (
    <PressableScale scaleTo={0.985} onPress={open} accessibilityRole="button" accessibilityLabel={`${order.title}, ${order.status}, ${order.date}. Opens the product`}>
      <View style={styles.top}>
        <View style={[styles.pill, { backgroundColor: tone + (isDark ? '2E' : '1A') }]}>
          <View style={[styles.dot, { backgroundColor: tone }]} />
          <Text style={{ color: tone, fontSize: 12, fontWeight: '800' }}>{order.status}</Text>
        </View>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>{order.date}</Text>
      </View>

      <View style={styles.row}>
        <ProductImage id={order.productId} uri={order.imageUrl} imageKey={order.imageKey} style={styles.image} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={2} style={[typography.body, { color: colors.textPrimary, fontWeight: '700' }]}>{order.title}</Text>
          <Text numberOfLines={1} style={[typography.caption, { color: colors.textSecondary, marginTop: 3 }]}>{order.brand} · {order.variant}</Text>
          <Text style={[typography.heading, { color: colors.textPrimary, fontSize: 16, marginTop: 8 }]}>{formatPrice(order.total)}</Text>
        </View>
        <View style={[styles.chev, { backgroundColor: isDark ? colors.surfaceMuted : '#FFE5F0' }]}>
          <CaretRight size={18} weight="bold" color={colors.accent} />
        </View>
      </View>

      {order.status === 'On the way' && address ? (
        <View style={[styles.ship, { borderTopColor: colors.border }]}>
          <MapPin size={15} weight="fill" color={brand.orange} />
          <Text numberOfLines={1} style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>Delivering to {address.city}, {address.state} {address.pincode}</Text>
        </View>
      ) : null}
    </PressableScale>
  );
}

export default function OrdersScreen() {
  useEffect(() => {
    addressActions.load();
  }, []);
  return <ListScreen title="My Orders" icon={Package} empty="No orders yet" load={getMyOrders} keyOf={(o) => o.id} row={(o) => <OrderRow order={o} />} />;
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  image: { width: 78, height: 100, borderRadius: 14 },
  chev: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  ship: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: StyleSheet.hairlineWidth * 2, marginTop: 14, paddingTop: 12 },
});