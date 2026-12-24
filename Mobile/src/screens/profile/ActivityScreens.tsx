import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '../../components/common/PressableScale';
import { imageKeyFor, ProductImage } from '../../components/profile/ProductImage';
import { getProductDetails } from '../../services/productDetails';
import { sharedStore } from '../../store/persistedSet';
import { useRecentlyViewed } from '../../store/recent';
import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import type { ProductDetails } from '../../types/productDetails';
import { formatPrice } from '../../utils/format';
import { Card, Page } from './shared';

/** Sample ids, shown in development only until the customer has activity of their own. */
const SAMPLE = __DEV__ ? ['p1', 'p2', 'b5'] : [];
const SAMPLE_NOTE = 'Sample products for preview.';

function Row({ id, extra }: { id: string; extra?: string }) {
  const { colors, typography } = useTheme();
  const [p, setP] = useState<ProductDetails | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    getProductDetails(id).then(setP).catch(() => setFailed(true));
  }, [id]);
  return (
    <PressableScale scaleTo={0.99} accessibilityRole="button" onPress={() => router.push({ pathname: '/product/[id]', params: { id } })}>
      <Card>
        <View style={styles.row}>
          <ProductImage id={id} uri={p?.images[0]} imageKey={imageKeyFor(id)} style={styles.image} />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={2} style={[typography.body, { color: colors.textPrimary, fontWeight: '700' }]}>{p?.name ?? (failed ? 'Product unavailable' : 'Loading…')}</Text>
            {p ? <Text style={[typography.body, { color: colors.textPrimary, marginTop: 2 }]}>{formatPrice(p.price, p.currency)}</Text> : null}
            {extra ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>{extra}</Text> : null}
          </View>
        </View>
      </Card>
    </PressableScale>
  );
}

export function SharedProductsScreen() {
  const own = sharedStore.use().items;
  const ids = own.length ? own : SAMPLE;
  return (
    <Page title="Shared Products" note={own.length ? undefined : SAMPLE_NOTE}>
      {ids.map((id) => <Row key={id} id={id} />)}
    </Page>
  );
}

export function RecentlyViewedScreen() {
  const own = useRecentlyViewed();
  const ids = own.length ? own.map((p) => p.id) : SAMPLE;
  return (
    <Page title="Recently Viewed" note={own.length ? undefined : SAMPLE_NOTE}>
      {ids.map((id) => <Row key={id} id={id} />)}
    </Page>
  );
}

const REVIEWS = __DEV__ ? [
  { id: 'p1', stars: 5, text: 'Lovely fabric and fits well.' },
  { id: 'p2', stars: 4, text: 'Good jacket, colour is slightly darker.' },
] : [];

export function RatingsReviewsScreen() {
  const { colors, typography } = useTheme();
  return (
    <Page title="Ratings & Reviews" note={REVIEWS.length ? 'Sample reviews for preview.' : 'No reviews yet.'}>
      {REVIEWS.map((r) => (
        <View key={r.id} style={{ gap: 6 }}>
          <Row id={r.id} extra={r.text} />
          <Text accessibilityLabel={`${r.stars} out of 5 stars`} style={[typography.body, { color: brand.orange, paddingLeft: 14 }]}>{'★'.repeat(r.stars) + '☆'.repeat(5 - r.stars)}</Text>
        </View>
      ))}
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  image: { width: 70, height: 90, borderRadius: 10 },
});
