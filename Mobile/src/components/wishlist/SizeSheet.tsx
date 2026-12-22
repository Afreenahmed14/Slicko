import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { usePalette } from '../profile/usePalette';
import type { ProductDetails, SizeStock } from '../../types/productDetails';
import { BottomSheet } from '../common/BottomSheet';
import { PressableScale } from '../common/PressableScale';
import { SizeChips } from './SizeChips';

/** Sizes to offer for a product without colour choices (colour-variant products open their page instead). */
export const sizesOf = (p: ProductDetails): SizeStock[] => p.sizes ?? (p.colours?.length === 1 ? p.colours[0].sizes ?? [] : []);

/** "Select size" sheet used by Move to Bag in the wishlist. */
export function SizeSheet({ product, onClose, onConfirm }: { product: ProductDetails | null; onClose: () => void; onConfirm: (p: ProductDetails, size: string) => void }) {
  const s = usePalette();
  const [size, setSize] = useState<string | null>(null);
  const [warn, setWarn] = useState(false);
  useEffect(() => { setSize(null); setWarn(false); }, [product?.id]);
  return (
    <BottomSheet visible={!!product} onClose={onClose} title="Select Size">
      {product ? (
        <>
          <Text numberOfLines={1} style={{ color: s.textSecondary, marginTop: -6, marginBottom: 16 }}>{product.brand ? `${product.brand} · ` : ''}{product.name}</Text>
          <SizeChips sizes={sizesOf(product)} value={size} onChange={(z) => { setSize(z); setWarn(false); }} />
          {warn ? <Text style={{ color: s.accent, fontWeight: '700', marginTop: 12 }}>Please select a size</Text> : <View style={{ height: 0 }} />}
          <PressableScale onPress={() => (size ? onConfirm(product, size) : setWarn(true))} accessibilityRole="button" accessibilityLabel="Move to bag" style={{ height: 52, borderRadius: 26, backgroundColor: s.accent, alignItems: 'center', justifyContent: 'center', marginTop: 20, opacity: size ? 1 : 0.8 }}>
            <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 15 }}>MOVE TO BAG</Text>
          </PressableScale>
        </>
      ) : null}
    </BottomSheet>
  );
}
