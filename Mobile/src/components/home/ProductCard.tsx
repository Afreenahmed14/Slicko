import { router } from 'expo-router';
import { TShirt } from 'phosphor-react-native';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { rememberViewed } from '../../store/recent';
import { elevation, useTheme } from '../../theme/theme';
import { formatPrice } from '../../utils/format';
import type { Product } from '../../types/home';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';
import { HeartButton } from './HeartButton';

type Props = { product: Product; width: number; imageAspect?: number; /** champagne studio backdrop for the product photo (Home / Explore only) */ studio?: boolean };

export const ProductCard = memo(function ProductCard({ product, width, imageAspect = 1.02, studio }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const open = () => {
    rememberViewed(product);
    router.push({ pathname: '/product/[id]', params: { id: product.id } });
  };
  return (
    <View style={[styles.card, elevation(theme, 1), { width, backgroundColor: colors.card, borderColor: colors.border }]}>
      <PressableScale
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, ${formatPrice(product.price, product.currency)}`}
      >
        <View style={{ width: width - 8, aspectRatio: imageAspect }}>
          <ArtImage image={product} icon={TShirt} label={product.name} style={styles.img} studio={studio} />
          {product.badge ? (
            <View style={[styles.badge, { backgroundColor: colors.accent }]}>
              <Text style={styles.badgeText}>{product.badge}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.body}>
          <Text numberOfLines={1} style={[styles.name, { color: colors.textSecondary }]}>
            {product.name}
          </Text>
          <Text style={[styles.price, { color: colors.textPrimary }]}>{formatPrice(product.price, product.currency)}</Text>
        </View>
      </PressableScale>
      {/* sibling (not child) of the card button, so interactive elements are never nested */}
      <View style={styles.heart}>
        <HeartButton id={product.id} name={product.name} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth * 2, padding: 4 },
  img: { flex: 1, borderRadius: 14 },
  badge: { position: 'absolute', left: 6, bottom: 6, paddingHorizontal: 7, height: 18, borderRadius: 9, justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 9.5, fontWeight: '700' },
  heart: { position: 'absolute', top: 10, right: 10 },
  body: { paddingHorizontal: 6, paddingTop: 7, paddingBottom: 6 },
  name: { fontSize: 12, lineHeight: 16 },
  price: { fontSize: 15, lineHeight: 20, fontWeight: '800', marginTop: 1 },
});
