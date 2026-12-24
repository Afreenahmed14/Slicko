import { router } from 'expo-router';
import { Check, ShoppingBag, Star, X } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { cartActions, useCart } from '../../hooks/useCart';
import { getSimilarProducts } from '../../services/productDetails';
import { rememberViewed } from '../../store/recent';
import { brand } from '../../theme/colors';
import { usePalette } from '../profile/usePalette';
import type { Product } from '../../types/home';
import { formatPrice } from '../../utils/format';
import { BottomSheet } from '../common/BottomSheet';
import { PressableScale } from '../common/PressableScale';
import { Skeleton } from '../common/Skeleton';
import { ArtImage } from '../home/ArtImage';

type Load = { status: 'loading' | 'ready' | 'error'; items: Product[] };

function Card({ p, w, i }: { p: Product; w: number; i: number }) {
  const s = usePalette();
  const { cart } = useCart(false);
  const added = !!cart?.sellers.some((g) => g.items.some((l) => l.productId === p.id));
  const open = () => {
    rememberViewed(p);
    router.push({ pathname: '/product/[id]', params: { id: p.id } });
  };
  const add = async () => {
    if (added) return;
    // Sizes / colours are chosen on the product page, so if the cart needs more detail we open it.
    const ok = await cartActions.add({ productId: p.id, quantity: 1, snapshot: { name: p.name, price: p.price, currency: p.currency, imageUrl: p.imageUrl, imageKey: p.imageKey } });
    if (!ok) open();
  };
  return (
    <Animated.View entering={FadeInRight.delay(Math.min(i, 5) * 70).duration(340)} style={{ width: w }}>
      <PressableScale onPress={open} accessibilityRole="button" accessibilityLabel={`${p.name}, ${formatPrice(p.price, p.currency)}`}>
        <View style={{ width: w, height: w * 1.3 }}>
          <ArtImage image={p} label={p.name} style={[StyleSheet.absoluteFill, { borderRadius: 16 }]} />
          {p.rating ? (
            <View style={styles.rate}>
              <Text style={styles.rateText}>{p.rating.toFixed(1)}</Text>
              <Star size={11} weight="fill" color={brand.blue} />
            </View>
          ) : null}
        </View>
        <Text numberOfLines={2} style={[styles.brand, { color: s.textPrimary }]}>{p.name}</Text>
        <Text style={{ color: s.textPrimary, fontWeight: '800', fontSize: 15.5, marginTop: 4 }}>{formatPrice(p.price, p.currency)}</Text>
      </PressableScale>
      <PressableScale onPress={add} accessibilityRole="button" accessibilityLabel={added ? `${p.name} is in your bag` : `Add ${p.name} to bag`} style={[styles.bag, added ? { backgroundColor: s.accent, borderColor: s.accent } : { borderColor: s.accent }]}>
        {added ? <Check size={16} weight="bold" color="#FFFFFF" /> : <ShoppingBag size={16} weight="bold" color={s.accent} />}
        <Text style={{ color: added ? '#FFFFFF' : s.accent, fontWeight: '800', fontSize: 14 }}>{added ? 'Added to Bag' : 'Add to Bag'}</Text>
      </PressableScale>
    </Animated.View>
  );
}

/** Myntra-style "Similar Products" bottom sheet for a wishlist item: swipe sideways, add to bag, tap to open. */
export function SimilarSheet({ product, onClose }: { product: { id: string; name: string; category?: string } | null; onClose: () => void }) {
  const s = usePalette();
  const { width } = useWindowDimensions();
  const [st, setSt] = useState<Load>({ status: 'loading', items: [] });
  const [shown, setShown] = useState<{ name: string } | null>(null);
  const w = Math.floor((width - 40) * 0.62);

  useEffect(() => {
    if (!product) return;
    setShown(product);
    let live = true;
    setSt({ status: 'loading', items: [] });
    getSimilarProducts(product.id, product.category)
      .then((items) => live && setSt({ status: 'ready', items }))
      .catch(() => live && setSt({ status: 'error', items: [] }));
    return () => { live = false; };
  }, [product]);

  return (
    <BottomSheet visible={!!product} onClose={onClose}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={{ color: s.textPrimary, fontSize: 21, fontWeight: '800', flex: 1 }}>Similar Products</Text>
        <PressableScale onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={10}><X size={26} color={s.textPrimary} /></PressableScale>
      </View>
      {st.status === 'loading' ? (
        <View style={{ flexDirection: 'row', gap: 14 }}>{[0, 1].map((k) => <Skeleton key={k} style={{ width: w, height: w * 1.3 + 90 }} />)}</View>
      ) : st.status === 'error' || st.items.length === 0 ? (
        <Text style={{ color: s.textSecondary, paddingVertical: 28, textAlign: 'center' }}>
          {st.status === 'error' ? 'Similar products will show here once the SLICKO backend is connected.' : `No similar products found${shown ? ` for ${shown.name}` : ''} right now.`}
        </Text>
      ) : (
        <FlatList horizontal data={st.items} keyExtractor={(p) => p.id} showsHorizontalScrollIndicator={false} ItemSeparatorComponent={() => <View style={{ width: 14 }} />} renderItem={({ item, index }) => <Card p={item} w={w} i={index} />} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4 }} />
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  rate: { position: 'absolute', left: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, height: 22, borderRadius: 7, backgroundColor: 'rgba(255,255,255,0.94)' },
  rateText: { color: '#080F2B', fontWeight: '800', fontSize: 12 },
  brand: { fontSize: 15.5, fontWeight: '800', marginTop: 10 },
  bag: { height: 46, borderRadius: 23, borderWidth: 1.5, marginTop: 12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
});
