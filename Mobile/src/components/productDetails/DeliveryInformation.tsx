import { ArrowUUpLeft, MapPinLine, Storefront, Truck, WarningCircle } from 'phosphor-react-native';
import { memo, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { useDeliveryLocation } from '../../hooks/useDeliveryLocation';
import { ApiError } from '../../services/apiClient';
import { checkDelivery } from '../../services/productDetails';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { DeliveryEstimate, ProductDetails } from '../../types/productDetails';
import { formatPrice } from '../../utils/format';
import { LocationSheet } from '../header/LocationSheet';

type State = { status: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error'; data?: DeliveryEstimate };

export const DeliveryInformation = memo(function DeliveryInformation({ product }: { product: ProductDetails }) {
  const { colors, typography } = useTheme();
  const { label, pin } = useDeliveryLocation();
  const [sheet, setSheet] = useState(false);
  const [st, setSt] = useState<State>({ status: 'idle' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!pin) return setSt({ status: 'idle' });
    const ctrl = new AbortController();
    setSt({ status: 'loading' });
    checkDelivery(product.id, pin, ctrl.signal)
      .then((data) => !ctrl.signal.aborted && setSt({ status: 'ready', data }))
      .catch((e) => {
        if (ctrl.signal.aborted) return;
        setSt({ status: e instanceof ApiError && e.code === 'NOT_CONFIGURED' ? 'unavailable' : 'error' });
      });
    return () => ctrl.abort();
  }, [product.id, pin, attempt]);

  const d = st.data;
  const Row = ({ icon: I, children }: { icon: typeof Truck; children: React.ReactNode }) => (
    <View style={styles.row}>
      <I size={20} color={brand.orange} weight="duotone" />
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.head}>
        <Text style={[typography.heading, { fontSize: 15, color: colors.textPrimary }]}>Delivery</Text>
        <Pressable onPress={() => setSheet(true)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Change delivery location">
          <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 13 }}>{pin ? 'Change' : 'Select'}</Text>
        </Pressable>
      </View>
      <Row icon={MapPinLine}>
        <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{pin ? (label || `PIN ${pin}`) : 'Select delivery location'}</Text>
        {pin ? <Text style={{ color: colors.textMuted, fontSize: 12.5 }}>PIN {pin}</Text> : <Text style={{ color: colors.textMuted, fontSize: 12.5 }}>Add a location to check delivery for this item.</Text>}
      </Row>

      {st.status === 'loading' ? <View style={styles.row}><ActivityIndicator color={colors.accent} /><Text style={{ color: colors.textSecondary }}>Checking delivery…</Text></View> : null}
      {st.status === 'error' ? (
        <Row icon={WarningCircle}>
          <Text style={{ color: colors.textSecondary }}>Couldn’t check delivery right now.</Text>
          <Pressable onPress={() => setAttempt((a) => a + 1)} accessibilityRole="button"><Text style={{ color: colors.accent, fontWeight: '800' }}>Retry</Text></Pressable>
        </Row>
      ) : null}
      {st.status === 'unavailable' ? (
        <Row icon={Truck}>
          <Text style={{ color: colors.textSecondary }}>{product.shippingInfo ?? 'Live delivery dates and charges appear once the store is connected.'}</Text>
        </Row>
      ) : null}
      {st.status === 'ready' && d ? (
        d.serviceable ? (
          <>
            <Row icon={Truck}>
              <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>{d.estimatedDelivery ?? 'Delivery available'}</Text>
              {d.charge != null ? (
                <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>
                  {d.charge === 0 ? 'Free delivery' : `Delivery ${formatPrice(d.charge, product.currency)}`}
                  {d.freeDeliveryAbove && d.charge > 0 ? ` · Free above ${formatPrice(d.freeDeliveryAbove, product.currency)}` : ''}
                </Text>
              ) : null}
            </Row>
            {d.returnWindowDays || d.replacementWindowDays || product.returnPolicy ? (
              <Row icon={ArrowUUpLeft}>
                <Text style={{ color: colors.textSecondary }}>
                  {[d.returnWindowDays ? `${d.returnWindowDays}-day returns` : null, d.replacementWindowDays ? `${d.replacementWindowDays}-day replacement` : null].filter(Boolean).join(' · ') || product.returnPolicy}
                </Text>
              </Row>
            ) : null}
          </>
        ) : (
          <Row icon={WarningCircle}>
            <Text style={{ color: colors.accent, fontWeight: '700' }}>Not deliverable to {pin}</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>{d.message ?? 'Try a different PIN code.'}</Text>
          </Row>
        )
      ) : null}
      {st.status !== 'ready' && st.status !== 'unavailable' && product.returnPolicy ? <Row icon={ArrowUUpLeft}><Text style={{ color: colors.textSecondary }}>{product.returnPolicy}</Text></Row> : null}
      {product.seller ? (
        <Row icon={Storefront}>
          <Text style={{ color: colors.textPrimary, fontWeight: '600' }}>Sold by {product.seller.name}</Text>
          {product.seller.rating ? <Text style={{ color: colors.textMuted, fontSize: 12.5 }}>★ {product.seller.rating.toFixed(1)}{product.seller.ratingCount ? ` · ${product.seller.ratingCount.toLocaleString('en-IN')} ratings` : ''}</Text> : null}
        </Row>
      ) : null}
      <LocationSheet visible={sheet} onClose={() => setSheet(false)} />
    </View>
  );
});
const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, marginTop: 22, borderRadius: 20, padding: 16, borderWidth: StyleSheet.hairlineWidth * 2, gap: 12 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
});
