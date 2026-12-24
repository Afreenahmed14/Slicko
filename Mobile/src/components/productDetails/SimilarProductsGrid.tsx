import { Sparkle, WarningCircle } from 'phosphor-react-native';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useSimilarProducts } from '../../hooks/useSimilarProducts';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { EmptyState } from '../common/EmptyState';
import { Skeleton } from '../common/Skeleton';
import { ProductGrid } from './ProductTile';

/** The page "More Like This" scrolls to: related products only (same type of item), in a grid. */
export const SimilarProductsGrid = memo(function SimilarProductsGrid({ productId, category, title = 'Similar Products', subtitle }: { productId: string; category?: string; title?: string; subtitle?: string }) {
  const { colors, typography } = useTheme();
  const r = useSimilarProducts(productId, category);
  return (
    <View style={styles.wrap}>
      <Text accessibilityRole="header" style={[typography.title, { color: colors.textPrimary, fontSize: 20, paddingHorizontal: GUTTER }]}>{title}</Text>
      {subtitle ? <Text style={{ color: colors.textSecondary, paddingHorizontal: GUTTER, marginTop: 2 }}>{subtitle}</Text> : null}
      <View style={{ height: 14 }} />
      {r.status === 'loading' ? (
        <View style={styles.skel}>{[0, 1].map((i) => <Skeleton key={i} style={styles.skelBox} />)}</View>
      ) : r.status === 'error' ? (
        <EmptyState icon={WarningCircle} title="Couldn’t load similar products" actionLabel="Retry" onAction={r.retry} />
      ) : r.items.length === 0 ? (
        <EmptyState icon={Sparkle} title="No similar products yet" />
      ) : (
        <ProductGrid items={r.items.slice(0, 8)} />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { marginTop: 30 },
  skel: { flexDirection: 'row', gap: 12, paddingHorizontal: GUTTER },
  skelBox: { flex: 1, height: 260 },
});
