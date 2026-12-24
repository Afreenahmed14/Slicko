import { LinearGradient } from 'expo-linear-gradient';
import { ShoppingBag } from 'phosphor-react-native';
import { memo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { brand } from '../../theme/colors';
import { elevation, useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';

const GRADIENT = [brand.gradientPink, brand.orange, brand.yellow] as const;
type Props = { onAdd: () => void; onBuy: () => void; busy: 'add' | 'buy' | null; soldOut?: boolean };

/** Floating purchase bar, pinned above the safe area while the page scrolls beneath it. */
export const ProductPurchaseBar = memo(function ProductPurchaseBar({ onAdd, onBuy, busy, soldOut }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const press = (fn: () => void) => () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    fn();
  };
  return (
    <View pointerEvents="box-none" style={[styles.host, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.bar, elevation(theme, 3), { backgroundColor: colors.pill, borderColor: colors.border }]}>
        {soldOut ? (
          <View style={[styles.sold, { backgroundColor: colors.surfaceMuted }]} accessibilityRole="text"><Text style={{ color: colors.textSecondary, fontWeight: '800', fontSize: 15 }}>Currently out of stock</Text></View>
        ) : (
          <>
            <PressableScale onPress={busy ? undefined : press(onAdd)} accessibilityRole="button" accessibilityLabel="Add to Bag" accessibilityState={{ busy: busy === 'add', disabled: !!busy }} style={styles.cell}>
              <LinearGradient colors={GRADIENT} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={[StyleSheet.absoluteFill, { borderRadius: 26 }]} />
              <View style={[styles.inner, { backgroundColor: colors.pill }]}>
                {busy === 'add' ? <ActivityIndicator color={colors.accent} /> : <><ShoppingBag size={19} weight="bold" color={colors.accent} /><Text style={[styles.label, { color: colors.textPrimary }]}>Add to Bag</Text></>}
              </View>
            </PressableScale>
            <PressableScale onPress={busy ? undefined : press(onBuy)} accessibilityRole="button" accessibilityLabel="Buy Now" accessibilityState={{ busy: busy === 'buy', disabled: !!busy }} style={styles.cell}>
              <LinearGradient colors={GRADIENT} start={{ x: 0, y: 1 }} end={{ x: 1, y: 0 }} style={[StyleSheet.absoluteFill, { borderRadius: 26 }]} />
              <View style={styles.inner}>{busy === 'buy' ? <ActivityIndicator color="#fff" /> : <Text style={[styles.label, { color: '#fff' }]}>Buy Now</Text>}</View>
            </PressableScale>
          </>
        )}
      </View>
    </View>
  );
});
const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, zIndex: 30 },
  bar: { flexDirection: 'row', gap: 10, padding: 8, borderRadius: 34, borderWidth: StyleSheet.hairlineWidth * 2 },
  cell: { flex: 1, height: 52, borderRadius: 26 },
  inner: { flex: 1, margin: 1.5, borderRadius: 24.5, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 15.5, fontWeight: '800', letterSpacing: 0.2 },
  sold: { flex: 1, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});
