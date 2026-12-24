import { router } from 'expo-router';
import { Star, TShirt } from 'phosphor-react-native';
import { memo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { rememberViewed } from '../../store/recent';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import type { Product } from '../../types/home';
import { formatPrice } from '../../utils/format';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from '../home/ArtImage';
import { HeartButton } from '../home/HeartButton';
import { softPink } from '../profile/tokens';

/**
 * Marketplace-style tile (Meesho / Myntra): tall photo, round heart on the corner, name, bold price and a rating chip.
 * The heart is a sibling of the tap area, so the two never nest.
 */
export const ProductTile = memo(function ProductTile({ product, width }: { product: Product; width: number }) {
  const theme = useTheme();
  const { colors, isDark } = theme;
  const open = () => {
    rememberViewed(product);
    router.push({ pathname: '/product/[id]', params: { id: product.id } });
  };
  return (
    <View style={[styles.card, elevation(theme, 1), { width, backgroundColor: colors.card, borderColor: colors.border }]}>
      <PressableScale onPress={open} scaleTo={0.98} accessibilityRole="button" accessibilityLabel={`${product.name}, ${formatPrice(product.price, product.currency)}`}>
        <View style={{ width, aspectRatio: 0.8 }}>
          <ArtImage image={product} icon={TShirt} label={product.name} style={styles.img} />
        </View>
        <View style={styles.body}>
          <Text numberOfLines={1} style={[styles.name, { color: colors.textSecondary }]}>{product.name}</Text>
          <Text style={[styles.price, { color: colors.textPrimary }]}>{formatPrice(product.price, product.currency)}</Text>
          {product.rating ? (
            <View style={[styles.chip, { backgroundColor: isDark ? colors.surfaceMuted : softPink }]}>
              <Text style={[styles.chipText, { color: colors.accent }]}>{product.rating.toFixed(1)}</Text>
              <Star size={11} weight="fill" color={brand.orange} />
            </View>
          ) : null}
        </View>
      </PressableScale>
      <View style={styles.heart}>
        <HeartButton id={product.id} name={product.name} size={34} />
      </View>
    </View>
  );
});

/** Two-column grid of tiles. */
export function ProductGrid({ items }: { items: Product[] }) {
  const { width } = useWindowDimensions();
  const w = Math.floor((width - GUTTER * 2 - 12) / 2);
  return (
    <View style={styles.grid}>
      {items.map((p) => (
        <ProductTile key={p.id} product={p} width={w} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth * 2, overflow: 'hidden' },
  img: { flex: 1 },
  body: { paddingHorizontal: 10, paddingTop: 9, paddingBottom: 11, gap: 3 },
  name: { fontSize: 13, lineHeight: 18 },
  price: { fontSize: 18, lineHeight: 24, fontWeight: '800' },
  chip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 3, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginTop: 3 },
  chipText: { fontSize: 12, fontWeight: '800' },
  heart: { position: 'absolute', top: 8, right: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: GUTTER },
});
