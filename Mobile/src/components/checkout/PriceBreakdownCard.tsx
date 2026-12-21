import { StyleSheet, Text, View } from 'react-native';

import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import type { PriceBreakdown } from '../../types/cart';
import { formatPrice } from '../../utils/format';

type Props = { pricing: PriceBreakdown; currency: string; isEstimate?: boolean };

/**
 * Renders backend-calculated totals. When `isEstimate` is true (the backend sent no pricing)
 * the card says so and the totals must not be treated as final.
 */
export function PriceBreakdownCard({ pricing, currency, isEstimate }: Props) {
  const theme = useTheme();
  const { colors, typography } = theme;
  const f = (n: number) => formatPrice(n, currency);
  const Row = ({ label, value, tone, strong }: { label: string; value: string; tone?: 'save'; strong?: boolean }) => (
    <View style={styles.row}>
      <Text style={[styles.label, { color: strong ? colors.textPrimary : colors.textSecondary, fontWeight: strong ? '800' : '500', fontSize: strong ? 16 : 14 }]}>{label}</Text>
      <Text style={[styles.value, { color: tone === 'save' ? colors.highlight : colors.textPrimary, fontWeight: strong ? '800' : '600', fontSize: strong ? 17 : 14 }]}>{value}</Text>
    </View>
  );
  return (
    <View style={[styles.card, elevation(theme, 1), { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[typography.heading, { color: colors.textPrimary, marginBottom: 8 }]}>Price details</Text>
      <Row label="Total MRP" value={f(pricing.totalMrp)} />
      {pricing.productDiscount > 0 ? <Row label="Product discount" value={`− ${f(pricing.productDiscount)}`} tone="save" /> : null}
      {pricing.couponDiscount > 0 ? <Row label="Coupon discount" value={`− ${f(pricing.couponDiscount)}`} tone="save" /> : null}
      <Row label="Delivery charges" value={pricing.deliveryCharges > 0 ? f(pricing.deliveryCharges) : 'Free'} tone={pricing.deliveryCharges > 0 ? undefined : 'save'} />
      {pricing.otherCharges > 0 ? <Row label="Other charges" value={f(pricing.otherCharges)} /> : null}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <Row label={isEstimate ? 'Estimated total' : 'Total payable'} value={f(pricing.payable)} strong />
      {pricing.totalSavings > 0 ? (
        <View style={[styles.save, { backgroundColor: colors.surfaceMuted }]}>
          <Text style={{ color: colors.highlight, fontWeight: '800', fontSize: 13 }}>You’re saving {f(pricing.totalSavings)} on this order</Text>
        </View>
      ) : null}
      {isEstimate ? <Text style={[typography.caption, { color: colors.textMuted, marginTop: 8 }]}>Estimated on this device. The final amount is confirmed at checkout.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: GUTTER, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth * 2, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5 },
  label: {},
  value: {},
  divider: { height: StyleSheet.hairlineWidth * 2, marginVertical: 8 },
  save: { marginTop: 10, paddingVertical: 9, paddingHorizontal: 12, borderRadius: 10 },
});
