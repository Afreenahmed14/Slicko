import { router } from 'expo-router';
import { X } from 'phosphor-react-native';
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useSimilarProducts } from '../../hooks/useSimilarProducts';
import { addToCart } from '../../services/cart';
import { getProductDetails } from '../../services/productDetails';
import { useTheme } from '../../theme/theme';
import type { Product } from '../../types/home';
import { formatPrice } from '../../utils/format';
import { IconButton } from '../common/IconButton';
import { PressableScale } from '../common/PressableScale';
import { imageKeyFor, ProductImage } from './ProductImage';

export type Similar = { id: string; name: string; category?: string };

function Item({ p, onClose }: { p: Product; onClose: () => void }) {
  const { colors, typography } = useTheme();
  const [label, setLabel] = useState('Add to Bag');
  const open = () => {
    onClose();
    router.push({ pathname: '/product/[id]', params: { id: p.id } });
  };
  const add = async () => {
    try {
      const d = await getProductDetails(p.id);
      // Size or colour must be chosen on the product page.
      if (d.sizes?.length || d.colours?.length) return open();
      await addToCart({ productId: p.id, quantity: 1, snapshot: { name: d.name, price: d.price, currency: d.currency, imageUrl: d.images[0], imageKey: imageKeyFor(p.id) } });
      setLabel('Added');
    } catch {
      setLabel('Try again');
    }
  };
  return (
    <View style={styles.item}>
      <PressableScale onPress={open} accessibilityLabel={p.name}>
        <ProductImage id={p.id} uri={p.imageUrl} style={styles.image} />
        {p.rating ? <Text style={[styles.rating, { backgroundColor: colors.surface, color: colors.textPrimary }]}>{p.rating.toFixed(1)} ★</Text> : null}
        <Text numberOfLines={1} style={[typography.body, { color: colors.textPrimary, marginTop: 8 }]}>{p.name}</Text>
        <Text style={[typography.heading, { color: colors.textPrimary, fontSize: 15 }]}>{formatPrice(p.price, p.currency)}</Text>
      </PressableScale>
      <PressableScale onPress={add} style={[styles.add, { borderColor: colors.accent }]}>
        <Text style={{ color: colors.accent, fontWeight: '700' }}>{label}</Text>
      </PressableScale>
    </View>
  );
}

function Body({ similar, onClose }: { similar: Similar; onClose: () => void }) {
  const { colors, typography } = useTheme();
  const r = useSimilarProducts(similar.id, similar.category);
  const message = r.status === 'loading' ? 'Loading…' : r.status === 'error' ? 'Couldn’t load. Close and try again.' : r.items.length ? '' : 'No similar products yet';
  return (
    <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
      <View style={styles.head}>
        <Text style={[typography.title, { color: colors.textPrimary, flex: 1 }]}>Similar Products</Text>
        <IconButton icon={X} label="Close similar products" onPress={onClose} size={36} />
      </View>
      {message ? (
        <Text style={[typography.body, styles.message, { color: colors.textSecondary }]}>{message}</Text>
      ) : (
        <FlatList horizontal data={r.items} keyExtractor={(p) => p.id} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.list} renderItem={({ item }) => <Item p={item} onClose={onClose} />} />
      )}
    </View>
  );
}

/** Myntra-style bottom sheet of similar products. */
export function SimilarSheet({ similar, onClose }: { similar: Similar | null; onClose: () => void }) {
  return (
    <Modal visible={!!similar} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.dim} onPress={onClose} accessibilityLabel="Close" />
      {similar ? <Body key={similar.id} similar={similar} onClose={onClose} /> : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: { flex: 1, backgroundColor: 'rgba(8,15,43,0.55)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 14, paddingBottom: 28 },
  head: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
  message: { padding: 24, textAlign: 'center' },
  list: { paddingHorizontal: 16, gap: 12 },
  item: { width: 152 },
  image: { width: 152, height: 200, borderRadius: 14 },
  rating: { position: 'absolute', left: 8, top: 170, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, fontSize: 12, fontWeight: '700' },
  add: { borderWidth: 1, borderRadius: 10, alignItems: 'center', paddingVertical: 9, marginTop: 8 },
});
