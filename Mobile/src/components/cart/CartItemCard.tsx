
import { router } from 'expo-router';
import { BookmarkSimple, Minus, Plus, TShirt, Trash } from 'phosphor-react-native';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';

import { elevation, useTheme } from '../../theme/theme';
import type { CartItem } from '../../types/cart';
import { formatPrice } from '../../utils/format';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from '../home/ArtImage';

type Props = {
  item: CartItem;
  currency: string;
  pending: boolean;
  onQuantity: (item: CartItem, qty: number) => void;
  onRemove: (item: CartItem) => void;
  onSaveForLater: (item: CartItem) => void;
};

export const CartItemCard = memo(function CartItemCard({
  item,
  currency,
  pending,
  onQuantity,
  onRemove,
  onSaveForLater,
}: Props) {
  const theme = useTheme();
  const { colors } = theme;

  const f = (n: number) => formatPrice(n, currency);
  const max = item.maxQuantity ?? 10;
  const unavailable = item.inStock === false;

  const open = () =>
    router.push({
      pathname: '/product/[id]',
      params: { id: item.productId },
    });

  const hasDiscount = !!item.mrp && item.mrp > item.price;

  const percent =
    item.discountPercent ??
    (hasDiscount
      ? Math.round(((item.mrp! - item.price) / item.mrp!) * 100)
      : 0);

  const variant = [
    item.size ? `Size ${item.size}` : null,
    item.color ? `Colour ${item.color}` : null,
  ]
    .filter(Boolean)
    .join('  |  ');

  return (
    <Animated.View
      layout={LinearTransition.duration(220)}
      exiting={FadeOut.duration(160)}
    >
      <View
        style={[
          styles.card,
          elevation(theme, 1),
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: pending ? 0.6 : 1,
          },
        ]}
      >
        <PressableScale
          onPress={open}
          accessibilityRole="button"
          accessibilityLabel={`Open ${item.name}`}
          style={styles.imgWrap}
        >
          <ArtImage
            image={item}
            icon={TShirt}
            label={item.name}
            style={styles.img}
          />
        </PressableScale>

        <View style={styles.body}>
          {item.brand ? (
            <Text
              numberOfLines={1}
              style={[styles.brand, { color: colors.textMuted }]}
            >
              {item.brand}
            </Text>
          ) : null}

          <Pressable onPress={open} accessibilityRole="link">
            <Text
              numberOfLines={2}
              style={[styles.name, { color: colors.textPrimary }]}
            >
              {item.name}
            </Text>
          </Pressable>

          {variant ? (
            <Text
              numberOfLines={1}
              style={[styles.variant, { color: colors.textSecondary }]}
            >
              {variant}
            </Text>
          ) : null}

          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.textPrimary }]}>
              {f(item.price)}
            </Text>

            {hasDiscount ? (
              <Text style={[styles.mrp, { color: colors.textMuted }]}>
                {f(item.mrp!)}
              </Text>
            ) : null}

            {percent > 0 ? (
              <Text style={[styles.off, { color: colors.highlight }]}>
                {percent}% off
              </Text>
            ) : null}
          </View>

          {unavailable ? (
            <Text
              accessibilityLiveRegion="polite"
              style={{
                color: colors.accent,
                fontSize: 12,
                fontWeight: '700',
                marginTop: 4,
              }}
            >
              Currently unavailable — remove to continue
            </Text>
          ) : null}

          <View style={styles.actions}>
            <View
              style={[
                styles.stepper,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                },
              ]}
              accessibilityRole="adjustable"
              accessibilityLabel={`Quantity ${item.quantity}`}
            >
              <Pressable
                onPress={() => onQuantity(item, item.quantity - 1)}
                disabled={pending || item.quantity <= 1}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={`Decrease quantity of ${item.name}`}
                style={[
                  styles.stepBtn,
                  (pending || item.quantity <= 1) && { opacity: 0.35 },
                ]}
              >
                <Minus size={15} weight="bold" color={colors.textPrimary} />
              </Pressable>

              <Text style={[styles.qty, { color: colors.textPrimary }]}>
                {item.quantity}
              </Text>

              <Pressable
                onPress={() => onQuantity(item, item.quantity + 1)}
                disabled={pending || unavailable || item.quantity >= max}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={`Increase quantity of ${item.name}`}
                accessibilityHint={
                  item.quantity >= max ? `Maximum ${max} per order` : undefined
                }
                style={[
                  styles.stepBtn,
                  (pending || unavailable || item.quantity >= max) && {
                    opacity: 0.35,
                  },
                ]}
              >
                <Plus size={15} weight="bold" color={colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.links}>
              <Pressable
                onPress={() => onSaveForLater(item)}
                disabled={pending}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Save ${item.name} for later`}
                style={styles.link}
              >
                <BookmarkSimple size={16} color={colors.textSecondary} />
                <Text
                  style={[styles.linkText, { color: colors.textSecondary }]}
                >
                  Save for later
                </Text>
              </Pressable>

              <Pressable
                onPress={() => onRemove(item)}
                disabled={pending}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.name}`}
                style={styles.link}
              >
                <Trash size={16} color={colors.accent} />
                <Text style={[styles.linkText, { color: colors.accent }]}>
                  Remove
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 10,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  imgWrap: {
    width: 92,
  },
  img: {
    width: 92,
    height: 124,
    borderRadius: 14,
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  brand: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 1,
  },
  name: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
  variant: {
    fontSize: 12,
    marginTop: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
  },
  mrp: {
    fontSize: 12.5,
    textDecorationLine: 'line-through',
  },
  off: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  actions: {
    marginTop: 'auto',
    paddingTop: 10,
    gap: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 18,
    height: 34,
  },
  stepBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    minWidth: 22,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
  },
  links: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 28,
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
