import { Heart, ShareNetwork } from 'phosphor-react-native';
import { Share, StyleSheet, View } from 'react-native';

import { sharedStore, wishlistStore } from '../../store/persistedSet';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { SimilarIcon } from '../common/SimilarIcon';
import { useWishlistFlight } from '../wishlist/WishlistFlight';

type Rect = { x: number; y: number; width: number; height: number };

/**
 * Similar, wishlist and share buttons under the product photo (Myntra style).
 * Adding to the wishlist pops a big heart in the middle of the photo, flies it up to the header heart
 * (which fills in and shows "+1"). `getPhotoRect` tells it where the photo is on screen.
 */
export function ProductActions({ id, name, onSimilar, getPhotoRect }: { id: string; name: string; onSimilar: () => void; getPhotoRect?: () => Promise<Rect | null> }) {
  const { colors } = useTheme();
  const { items } = wishlistStore.use();
  const saved = items.includes(id);
  const flight = useWishlistFlight();
  const box = [styles.box, { backgroundColor: colors.surfaceMuted }];

  const toggle = async () => {
    const adding = !saved;
    wishlistStore.toggle(id);
    if (!adding) return;
    const r = await getPhotoRect?.();
    // Start in the visible part of the photo; without it, fall back to the button itself.
    flight.play(r ? { from: { x: r.x + r.width / 2, y: Math.max(r.y + r.height / 2, 200) }, big: true } : { big: false });
  };

  return (
    <View style={styles.row}>
      <PressableScale onPress={onSimilar} accessibilityRole="button" accessibilityLabel="Similar products" style={box}>
        <SimilarIcon size={24} color={colors.textPrimary} />
      </PressableScale>
      <PressableScale onPress={toggle} accessibilityRole="button" accessibilityLabel={saved ? 'Remove from wishlist' : 'Add to wishlist'} accessibilityState={{ selected: saved }} style={box}>
        <View ref={flight.sourceRef} collapsable={false}>
          <Heart size={24} weight={saved ? 'fill' : 'regular'} color={saved ? colors.accent : colors.textPrimary} />
        </View>
      </PressableScale>
      <PressableScale onPress={() => { sharedStore.touch(id); Share.share({ message: `${name} on SLICKO` }).catch(() => {}); }} accessibilityRole="button" accessibilityLabel="Share product" style={box}>
        <ShareNetwork size={22} color={colors.textPrimary} />
      </PressableScale>
      {flight.layer}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, paddingHorizontal: GUTTER, paddingTop: 12 },
  box: { flex: 1, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
