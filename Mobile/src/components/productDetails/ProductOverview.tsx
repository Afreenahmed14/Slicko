import { Star } from 'phosphor-react-native';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { ProductDetails } from '../../types/productDetails';
import { formatPrice } from '../../utils/format';
import { LOW_STOCK, discountOf } from './variantUtils';

type Props = { product: ProductDetails; price: number; mrp?: number; units: number | null };

export const ProductOverview = memo(function ProductOverview({ product: p, price, mrp, units }: Props) {
  const { colors, typography } = useTheme();
  const pct = discountOf(price, mrp, mrp === p.mrp ? p.discountPercent : undefined);
  const out = p.availability === 'out_of_stock' || p.availability === 'unavailable' || units === 0;
  const low = !out && (p.availability === 'low_stock' || (units != null && units > 0 && units <= LOW_STOCK));
  return (
    <View style={styles.wrap}>
      {p.badges?.length ? (
        <View style={styles.badges}>
          {p.badges.map((b) => (
            <View key={b} style={[styles.badge, { backgroundColor: b === 'New Arrival' ? colors.surfaceMuted : brand.orange + '22', borderColor: brand.orange + '55' }]}>
              <Text style={{ color: brand.orange, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.6 }}>{b.toUpperCase()}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {p.brand ? <Text style={[typography.eyebrow, { color: colors.accent }]}>{p.brand}</Text> : null}
      <Text style={[typography.title, { color: colors.textPrimary, marginTop: 4 }]} accessibilityRole="header">{p.name}</Text>
      {p.subtitle ? <Text style={[typography.body, { color: colors.textSecondary, marginTop: 4 }]}>{p.subtitle}</Text> : null}

      <View style={styles.priceRow}>
        <Text style={[styles.price, { color: colors.textPrimary }]}>{formatPrice(price, p.currency)}</Text>
        {mrp && mrp > price ? <Text style={[styles.mrp, { color: colors.textMuted }]}>{formatPrice(mrp, p.currency)}</Text> : null}
        {pct > 0 ? <Text style={[styles.off, { color: brand.orange }]}>{pct}% OFF</Text> : null}
      </View>

      <View style={styles.metaRow}>
        {typeof p.rating === 'number' && p.rating > 0 ? (
          <View style={[styles.rating, { backgroundColor: colors.surfaceMuted }]} accessibilityLabel={`Rated ${p.rating.toFixed(1)} out of 5`}>
            <Star size={13} weight="fill" color={brand.yellow} />
            <Text style={{ color: colors.textPrimary, fontWeight: '800', fontSize: 13 }}>{p.rating.toFixed(1)}</Text>
            {p.reviewCount ? <Text style={{ color: colors.textMuted, fontSize: 12.5 }}>· {p.reviewCount.toLocaleString('en-IN')} {p.reviewCount === 1 ? 'review' : 'reviews'}</Text> : null}
          </View>
        ) : null}
        <Text style={{ fontSize: 13, fontWeight: '700', color: out ? colors.accent : low ? brand.orange : colors.textSecondary }}>
          {out ? 'Out of stock' : low ? (units ? `Only ${units} left` : 'Low stock') : 'In stock'}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: GUTTER, paddingTop: 18 },
  badges: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  badge: { paddingHorizontal: 9, height: 22, borderRadius: 11, justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth * 2 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  price: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
  mrp: { fontSize: 16, textDecorationLine: 'line-through' },
  off: { fontSize: 14, fontWeight: '800' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, height: 26, borderRadius: 13 },
});
