import { router } from 'expo-router';
import { ArrowLeft, Cards, Handbag, Heart, ShareNetwork, Trash } from 'phosphor-react-native';
import { SimilarIcon } from '../components/common/SimilarIcon';
import { useEffect, useRef, useState } from 'react';
import { Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { SharedValue, useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, ZoomOut } from 'react-native-reanimated';

import { EmptyState } from '../components/common/EmptyState';
import { IconButton } from '../components/common/IconButton';
import { PressableScale } from '../components/common/PressableScale';
import { useGlobalHeaderMetrics } from '../components/header/GlobalHeader';
import { PeopleAlsoViewed } from '../components/productDetails/PeopleAlsoViewed';
import { imageKeyFor, ProductImage } from '../components/profile/ProductImage';
import { Similar, SimilarSheet } from '../components/profile/SimilarSheet';
import { useTabBarMetrics } from '../hooks/useTabBarMetrics';
import { addToCart } from '../services/cart';
import { getProductDetails } from '../services/productDetails';
import { sharedStore, wishlistStore } from '../store/persistedSet';
import { brand } from '../theme/colors';
import { useTheme } from '../theme/theme';
import type { ProductDetails } from '../types/productDetails';
import { formatPrice } from '../utils/format';

const ROW_GAP = 14; // card margins between rows (approx.), used to estimate where a card sits for the scroll tilt

/**
 * 3D wall: each card swings in from depth (rotated on X and Y, staggered), settles with a spring, and then
 * tilts gently toward / away from you depending on where it is on the screen while you scroll.
 */
function Card({ id, index, scrollY, viewH, onSimilar }: { id: string; index: number; scrollY: SharedValue<number>; viewH: number; onSimilar: (s: Similar) => void }) {
  const { colors, typography, isDark } = useTheme();
  const reduced = useReducedMotion();
  const [p, setP] = useState<ProductDetails | null>(null);
  const [note, setNote] = useState('');
  const enter = useSharedValue(reduced ? 1 : 0);
  const cardH = useSharedValue(260);
  useEffect(() => {
    getProductDetails(id).then(setP).catch(() => setNote('Couldn’t load'));
  }, [id]);
  useEffect(() => {
    if (!reduced) enter.value = withDelay(180 + Math.min(index, 9) * 90, withSpring(1, { damping: 13, stiffness: 90, mass: 0.9 }));
  }, [index, reduced, enter]);

  const side = index % 2 === 0 ? -1 : 1;
  const row = Math.floor(index / 2);
  const anim = useAnimatedStyle(() => {
    const e = enter.value;
    const rowH = cardH.value + ROW_GAP;
    const centre = (row + 0.5) * rowH;
    const rel = Math.max(-1.2, Math.min(1.2, (centre - scrollY.value - viewH / 2) / (viewH / 2)));
    const tilt = reduced ? 0 : -rel * 9; // above centre leans back, below leans forward
    return {
      opacity: Math.min(1, e * 1.5),
      transform: [
        { perspective: 900 },
        { translateY: (1 - e) * 90 },
        { translateX: side * (1 - e) * 50 },
        { rotateX: `${(1 - e) * -55 + tilt}deg` },
        { rotateY: `${side * (1 - e) * 38}deg` },
        { scale: (0.74 + 0.26 * e) * (1 - Math.abs(rel) * 0.035) },
      ],
    };
  });

  const soldOut = p?.availability === 'out_of_stock' || p?.stock === 0;
  const low = !soldOut && p?.availability === 'low_stock';
  const open = () => router.push({ pathname: '/product/[id]', params: { id } });
  const similar = () => p && onSimilar({ id, name: p.name, category: p.category });
  const move = async () => {
    if (!p) return;
    // Size or colour must be chosen on the product page.
    if (p.sizes?.length || p.colours?.length) return open();
    try {
      await addToCart({ productId: id, quantity: 1, snapshot: { name: p.name, price: p.price, currency: p.currency, imageUrl: p.images[0], imageKey: imageKeyFor(id) } });
      wishlistStore.remove(id);
    } catch {
      setNote('Try again');
    }
  };
  const Action = soldOut ? Cards : Handbag;

  return (
    <Animated.View
      exiting={ZoomOut.duration(240)}
      onLayout={(e) => {
        cardH.value = e.nativeEvent.layout.height;
      }}
      style={[styles.cell, anim]}
    >
      <View>
        <PressableScale onPress={open} accessibilityLabel={p?.name ?? 'Product'}>
          <ProductImage id={id} uri={p?.images[0]} style={[styles.image, soldOut && { opacity: 0.4 }]} />
        </PressableScale>
        {soldOut || low ? <Text style={[styles.band, soldOut ? styles.bandMiddle : styles.bandTop]}>{soldOut ? 'OUT OF STOCK' : 'LOW STOCK'}</Text> : null}
        {p?.rating ? <Text style={[styles.rating, { backgroundColor: colors.surface, color: colors.textPrimary }]}>{p.rating.toFixed(1)} ★{p.reviewCount ? ` | ${p.reviewCount}` : ''}</Text> : null}
        <PressableScale onPress={soldOut ? similar : move} disabled={!p} accessibilityRole="button" style={[styles.action, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
          <Action size={15} color={colors.accent} weight="bold" />
          <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 12.5 }}>{soldOut ? 'Similar' : note && p ? note : 'Add'}</Text>
        </PressableScale>
      </View>
      <PressableScale onPress={open} accessibilityLabel={p?.name ?? 'Product'} style={styles.info}>
        <Text numberOfLines={1} style={[typography.body, { color: colors.textPrimary, fontWeight: '700' }]}>{p?.brand ?? p?.name ?? (note || 'Loading…')}</Text>
        <Text numberOfLines={1} style={[typography.caption, { color: colors.textSecondary }]}>{p?.brand ? p.name : p?.category ?? ' '}</Text>
        <View style={styles.prices}>
          {p?.mrp && p.mrp > p.price ? <Text style={[typography.caption, { color: colors.textMuted, textDecorationLine: 'line-through' }]}>{formatPrice(p.mrp, p.currency)}</Text> : null}
          <Text style={[typography.heading, { color: colors.textPrimary, fontSize: 15 }]}>{p ? formatPrice(p.price, p.currency) : ' '}</Text>
          {p?.mrp && p.mrp > p.price ? <Text style={[typography.caption, { color: brand.orange, fontWeight: '700' }]}>{p.discountPercent ?? Math.round((1 - p.price / p.mrp) * 100)}% OFF</Text> : null}
        </View>
      </PressableScale>
      <View style={[styles.tools, { backgroundColor: isDark ? '#11152A' : '#F7F7FA' }]}>
        <PressableScale onPress={() => wishlistStore.remove(id)} accessibilityLabel="Remove from wishlist" style={styles.tool}>
          <Trash size={17} color={colors.accent} />
        </PressableScale>
        <PressableScale onPress={similar} accessibilityLabel="Similar products" style={styles.tool}>
          <SimilarIcon size={19} color={colors.textPrimary} />
        </PressableScale>
        <PressableScale onPress={() => p && (sharedStore.touch(id), Share.share({ message: `${p.name}, ${formatPrice(p.price, p.currency)} on SLICKO` }))} accessibilityLabel="Share product" style={styles.tool}>
          <ShareNetwork size={17} color={colors.textPrimary} />
        </PressableScale>
      </View>
    </Animated.View>
  );
}

export default function WishlistScreen() {
  const { colors, typography, isDark } = useTheme();
  const { items, hydrated } = wishlistStore.use();
  const { height } = useWindowDimensions();
  const { contentTop } = useGlobalHeaderMetrics();
  const { screenBottomInset } = useTabBarMetrics();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.value = e.contentOffset.y;
  });
  const [similar, setSimilar] = useState<Similar | null>(null);

  return (
    <View style={styles.root}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: isDark ? '#090B18' : '#FFFFFF' }]} />
      {/* The floating global header sits on top of this screen, so the back bar starts below it. */}
      <View style={[styles.bar, { paddingTop: contentTop }]}>
        <IconButton icon={ArrowLeft} label="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
        <Text accessibilityRole="header" style={[typography.title, { color: colors.textPrimary }]}>{`Wishlist (${items.length})`}</Text>
      </View>
      <Animated.FlatList
        data={items}
        numColumns={2}
        keyExtractor={(id) => id}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ padding: 6, paddingBottom: screenBottomInset }}
        ListEmptyComponent={hydrated ? <EmptyState icon={Heart} title="Your wishlist is empty" message="Tap the heart on a product to save it." /> : undefined}
        renderItem={({ item, index }) => <Card id={item} index={index} scrollY={scrollY} viewH={height} onSimilar={setSimilar} />}
        ListFooterComponent={
          <PeopleAlsoViewed hideSaved />
        }
      />
      <SimilarSheet similar={similar} onClose={() => setSimilar(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingBottom: 10 },
  cell: { width: '50%', maxWidth: '47%', margin: '1.5%' },
  image: { width: '100%', aspectRatio: 3 / 4, borderRadius: 12 },
  action: { position: 'absolute', right: 8, bottom: -10, flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, elevation: 3 },
  band: { position: 'absolute', left: 0, right: 0, textAlign: 'center', paddingVertical: 5, fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: '#FFFFFF', backgroundColor: 'rgba(8,15,43,0.55)' },
  bandTop: { top: 0 },
  bandMiddle: { top: '50%' },
  info: { paddingHorizontal: 2, paddingTop: 16, gap: 1 },
  prices: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 5 },
  rating: { position: 'absolute', left: 8, bottom: 8, maxWidth: '45%', borderRadius: 14, paddingHorizontal: 8, paddingVertical: 3, fontSize: 11, fontWeight: '700' },
  tools: { flexDirection: 'row', borderRadius: 12, marginTop: 8, marginBottom: 10 },
  tool: { flex: 1, height: 36, alignItems: 'center', justifyContent: 'center' },
});
