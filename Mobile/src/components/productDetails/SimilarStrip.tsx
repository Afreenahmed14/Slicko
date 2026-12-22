import { router } from 'expo-router';
import { TShirt } from 'phosphor-react-native';
import { memo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { useSimilarProducts } from '../../hooks/useSimilarProducts';
import { rememberViewed } from '../../store/recent';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { Product } from '../../types/home';
import { PressableScale } from '../common/PressableScale';
import { ArtImage, ImageRef } from '../home/ArtImage';

const W = 64;
const H = 80;

/**
 * "N Similar Products" — a thumbnail strip right under the photos (Meesho). The first thumbnail is the product you
 * are on (pink frame); the rest are related items, one tap away.
 */
export const SimilarStrip = memo(function SimilarStrip({ productId, category, current }: { productId: string; category?: string; current: ImageRef }) {
  const { colors, typography } = useTheme();
  const { items } = useSimilarProducts(productId, category);
  if (!items.length) return null;
  const open = (p: Product) => {
    rememberViewed(p);
    router.push({ pathname: '/product/[id]', params: { id: p.id } });
  };
  return (
    <View style={styles.wrap}>
      <Text style={[typography.body, { color: colors.textSecondary, fontWeight: '600', paddingHorizontal: GUTTER }]}>
        {items.length} Similar Product{items.length === 1 ? '' : 's'}
      </Text>
      <FlatList
        horizontal
        data={items.slice(0, 10)}
        keyExtractor={(p) => p.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View accessible accessibilityLabel="This product" style={[styles.thumb, styles.selected, { borderColor: colors.accent }]}>
            <ArtImage image={current} icon={TShirt} label="This product" style={StyleSheet.absoluteFill} />
          </View>
        }
        renderItem={({ item }) => (
          <PressableScale onPress={() => open(item)} accessibilityRole="button" accessibilityLabel={`Similar product: ${item.name}`} style={[styles.thumb, { borderColor: colors.border }]}>
            <ArtImage image={item} icon={TShirt} label={item.name} style={StyleSheet.absoluteFill} />
          </PressableScale>
        )}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { marginTop: 16 },
  list: { paddingHorizontal: GUTTER, gap: 10, paddingTop: 10 },
  thumb: { width: W, height: H, borderRadius: 10, overflow: 'hidden', borderWidth: 1 },
  selected: { borderWidth: 2.5 },
});
