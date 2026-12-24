import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Heart, Package, Tag, Wallet } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { wishlistStore } from '../../store/persistedSet';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';

type TileProps = { label: string; sub: string; icon: Icon; href: string; tint: string; face: readonly [string, string] };

/** Tinted card with a large icon block floating over its top edge. */
function Tile({ label, sub, icon: I, href, tint, face }: TileProps) {
  const { colors, typography } = useTheme();
  return (
    <PressableScale scaleTo={0.94} onPress={() => router.push(href as never)} accessibilityRole="button" accessibilityLabel={`${label}. ${sub}`} style={styles.cell}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <LinearGradient colors={[`${tint}55`, `${tint}00`]} style={StyleSheet.absoluteFill} />
        <Text numberOfLines={1} style={[typography.heading, styles.label, { color: colors.textPrimary }]}>{label}</Text>
        <Text numberOfLines={1} style={[typography.caption, styles.sub, { color: colors.textSecondary, borderTopColor: colors.border }]}>{sub}</Text>
      </View>
      <View pointerEvents="none" style={styles.float}>
        <View style={[styles.depth, { backgroundColor: tint }]} />
        <LinearGradient colors={face} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.face}>
          <I size={24} weight="fill" color="#FFFFFF" />
        </LinearGradient>
      </View>
    </PressableScale>
  );
}

/** My Orders · Wishlist · SLICKO Balance · Coupons & Offers. */
export function QuickTiles() {
  const saved = wishlistStore.use().items.length;
  return (
    <View style={styles.row}>
      <Tile label="My Orders" sub="Track now" icon={Package} href="/profile/orders" tint={brand.purple} face={[brand.blue, brand.purple]} />
      <Tile label="Wishlist" sub={saved ? `${saved} saved` : 'Save styles'} icon={Heart} href="/wishlist" tint={brand.pink} face={[brand.gradientPink, brand.pink]} />
      <Tile label="Balance" sub="Wallet" icon={Wallet} href="/profile/slicko-balance" tint={brand.orange} face={[brand.orange, brand.yellow]} />
      <Tile label="Coupons" sub="Offers" icon={Tag} href="/profile/offers" tint={brand.blue} face={[brand.purple, brand.gradientPink]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: GUTTER, gap: 8, paddingTop: 12 },
  cell: { flex: 1, minWidth: 0, paddingTop: 20 },
  card: { borderRadius: 14, borderWidth: 1, overflow: 'hidden', paddingTop: 34, alignItems: 'center' },
  label: { fontSize: 12, fontWeight: '700' },
  sub: { alignSelf: 'stretch', textAlign: 'center', fontSize: 10, borderTopWidth: 1, marginTop: 6, paddingVertical: 5, paddingHorizontal: 2 },
  float: { position: 'absolute', top: 0, alignSelf: 'center', width: 46, height: 50 },
  depth: { position: 'absolute', left: 3, top: 4, width: 44, height: 44, borderRadius: 13, opacity: 0.55, transform: [{ rotate: '-8deg' }] },
  face: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
});
