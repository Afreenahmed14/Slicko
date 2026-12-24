import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { CheckCircle, Flask, Receipt, WarningCircle, X } from 'phosphor-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddressCard } from '../components/address/AddressCard';
import { LoadError } from '../components/checkout/LoadError';
import { OrderItemsList } from '../components/checkout/OrderItemsList';
import { PriceBreakdownCard } from '../components/checkout/PriceBreakdownCard';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { Skeleton } from '../components/common/Skeleton';
import { checkoutSession } from '../hooks/useCheckout';
import { ApiError } from '../services/apiClient';
import { getDevPreviewOrder, getOrderDetails, getOrderStatus } from '../services/orders';
import { GUTTER } from '../theme/spacing';
import { elevation, useTheme } from '../theme/theme';
import type { Order } from '../types/checkout';
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from '../utils/orderLabels';

function headline(o: Order) {
  if (o.isDevPreview) return { title: 'Development preview', sub: 'No order was placed. This only shows the layout of the confirmation screen.', tone: 'dev' as const };
  if (o.paymentStatus === 'paid') return { title: 'Payment successful', sub: 'Thank you! Your order is confirmed.', tone: 'ok' as const };
  if (o.paymentStatus === 'cod_pending') return { title: 'Order placed', sub: 'Pay in cash when your order arrives.', tone: 'ok' as const };
  if (o.paymentStatus === 'failed') return { title: 'Payment failed', sub: 'Your order is saved but payment didn’t go through.', tone: 'bad' as const };
  return { title: 'Order received', sub: 'We’re waiting for your payment to be confirmed.', tone: 'wait' as const };
}

/** Shows ONLY what the backend returned (or the explicitly-flagged dev preview). Never invents an order. */
export default function OrderConfirmationScreen() {
  const theme = useTheme();
  const { colors, typography } = theme;
  const { top, bottom } = useSafeAreaInsets();
  const { orderId, preview } = useLocalSearchParams<{ orderId?: string; preview?: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (preview) {
        const addressId = checkoutSession.get().addressId;
        if (!addressId) throw new ApiError('HTTP', 'Select an address first to preview this screen.');
        setOrder(await getDevPreviewOrder(addressId));
      } else if (orderId) setOrder(await getOrderDetails(orderId));
      else throw new ApiError('HTTP', 'No order to show.');
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError('NETWORK', 'Failed'));
    } finally {
      setLoading(false);
    }
  }, [orderId, preview]);
  useEffect(() => {
    load();
  }, [load]);

  const refreshStatus = async () => {
    if (!order || order.isDevPreview || refreshing) return;
    setRefreshing(true);
    try {
      const s = await getOrderStatus(order.orderId);
      setOrder((o) => (o ? { ...o, status: s.status, paymentStatus: s.paymentStatus } : o));
    } catch {
      /* keep what we have; the user can retry */
    } finally {
      setRefreshing(false);
    }
  };

  const home = () => router.navigate('/home');
  const h = order ? headline(order) : null;
  const Icon = h?.tone === 'bad' ? WarningCircle : h?.tone === 'dev' ? Flask : CheckCircle;
  const iconColor = h?.tone === 'bad' ? colors.accent : h?.tone === 'dev' ? colors.highlight : colors.highlight;

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
      <View style={[styles.bar, { paddingTop: top + 8 }]}>
        <Text accessibilityRole="header" style={[typography.heading, { color: colors.textPrimary, flex: 1 }]}>Order confirmation</Text>
        <Pressable onPress={home} hitSlop={12} accessibilityRole="button" accessibilityLabel="Close and go to home">
          <X size={24} color={colors.textPrimary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: bottom + 28 }} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={{ paddingHorizontal: GUTTER, gap: 12 }}>
            <Skeleton style={{ height: 150, borderRadius: 20 }} />
            <Skeleton style={{ height: 170, borderRadius: 18 }} />
          </View>
        ) : error || !order || !h ? (
          <LoadError error={error} onRetry={load} what="your order" />
        ) : (
          <>
            <View style={[styles.hero, elevation(theme, 2), { backgroundColor: colors.card, borderColor: h.tone === 'bad' ? colors.accent : colors.border }]}>
              <Icon size={54} weight="fill" color={iconColor} />
              <Text style={[typography.title, { color: colors.textPrimary, marginTop: 10, textAlign: 'center' }]}>{h.title}</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 14, textAlign: 'center', marginTop: 4, lineHeight: 20 }}>{h.sub}</Text>
              <View style={[styles.idBox, { backgroundColor: colors.surfaceMuted }]}>
                <Receipt size={18} color={colors.textSecondary} />
                <Text selectable accessibilityLabel={`Order ID ${order.orderId}`} style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 14, letterSpacing: 0.4 }}>{order.orderId}</Text>
              </View>
              <View style={styles.statusRow}>
                <View style={styles.statusCol}>
                  <Text style={{ color: colors.textMuted, fontSize: 11.5 }}>Order status</Text>
                  <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 14 }}>{ORDER_STATUS_LABEL[order.status] ?? order.status}</Text>
                </View>
                <View style={styles.statusCol}>
                  <Text style={{ color: colors.textMuted, fontSize: 11.5 }}>Payment</Text>
                  <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 14 }}>
                    {PAYMENT_STATUS_LABEL[order.paymentStatus] ?? order.paymentStatus}
                    {order.paymentMethod ? ` · ${PAYMENT_METHOD_LABEL[order.paymentMethod]}` : ''}
                  </Text>
                </View>
              </View>
              {order.estimatedDelivery ? <Text style={{ color: colors.highlight, fontWeight: '800', fontSize: 14, marginTop: 12 }}>{order.estimatedDelivery}</Text> : null}
              {!order.isDevPreview ? (
                <Pressable onPress={refreshStatus} disabled={refreshing} hitSlop={8} accessibilityRole="button" style={{ marginTop: 12, minHeight: 24, justifyContent: 'center' }}>
                  {refreshing ? <ActivityIndicator color={colors.accent} /> : <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13.5 }}>Refresh status</Text>}
                </Pressable>
              ) : null}
            </View>

            <Text accessibilityRole="header" style={[typography.heading, styles.section, { color: colors.textPrimary }]}>Delivery address</Text>
            <View style={{ paddingHorizontal: GUTTER }}>
              <AddressCard address={order.address} />
            </View>

            <Text accessibilityRole="header" style={[typography.heading, styles.section, { color: colors.textPrimary }]}>Items ordered</Text>
            <OrderItemsList sellers={order.sellers} currency={order.currency} />

            <View style={{ height: 22 }} />
            <PriceBreakdownCard pricing={order.pricing} currency={order.currency} />

            <PrimaryButton label="Continue Shopping" onPress={home} style={{ marginHorizontal: GUTTER, marginTop: 24 }} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: GUTTER, paddingBottom: 14 },
  hero: { marginHorizontal: GUTTER, borderRadius: 24, borderWidth: 1, padding: 20, alignItems: 'center' },
  idBox: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 38, borderRadius: 19, marginTop: 16 },
  statusRow: { flexDirection: 'row', alignSelf: 'stretch', marginTop: 16, gap: 12 },
  statusCol: { flex: 1, alignItems: 'center' },
  section: { paddingHorizontal: GUTTER, marginTop: 22, marginBottom: 10 },
});
