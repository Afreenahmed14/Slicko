import { LinearGradient } from 'expo-linear-gradient';
import { ShoppingBag, Tag } from 'phosphor-react-native';
import { memo, useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '../common/PressableScale';
import { buzz } from './vibesUi';
import { brand } from '../../theme/colors';
import { elevation, useTheme } from '../../theme/theme';
import { formatPrice } from '../../utils/format';

type Props = {
  count: number; total: number; savings: number; unavailable: number; currency: string;
  adding: boolean; allInCart: boolean; onAdd: () => void; onViewCart: () => void;
  /** False for temporary external catalogue records that are not SLICKO inventory. */
  purchaseEnabled?: boolean;
  /** Reports the bar's height so the page can reserve exactly that much scroll space. */
  onHeight?: (h: number) => void;
};

/** Sticky bottom bar: live selection totals + the single "add" CTA. */
export const ComboSummaryBar = memo(function ComboSummaryBar({ count, total, savings, unavailable, currency, adding, allInCart, onAdd, onViewCart, onHeight, purchaseEnabled = true }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const insets = useSafeAreaInsets();
  const narrow = useWindowDimensions().width < 380;
  const disabled = count === 0 || !purchaseEnabled;
  const cta = !purchaseEnabled ? 'PREVIEW ONLY · CART NOT CONNECTED' : allInCart ? 'VIEW CART' : 'ADD SELECTED ITEMS TO CART';

  // The number itself changes in the same render as the selection (never delayed); the pulse only draws the eye.
  const bump = useSharedValue(1);
  useEffect(() => { bump.set(withSequence(withTiming(1.07, { duration: 90 }), withTiming(1, { duration: 180 }))); }, [total, bump]);
  const bumpStyle = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));

  return (
    <View
      onLayout={(e) => onHeight?.(e.nativeEvent.layout.height)}
      style={[styles.host, elevation(theme, 3), { backgroundColor: colors.pill, borderColor: colors.border, paddingBottom: Math.max(insets.bottom, 12) }]}
    >
      <View style={styles.col}>
      <View style={styles.sum}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.caption, { color: colors.textSecondary }]} accessibilityLiveRegion="polite">
            {count} item{count === 1 ? '' : 's'} selected{unavailable ? ` · ${unavailable} unavailable` : ''}
          </Text>
          <Animated.View style={[{ alignSelf: 'flex-start' }, bumpStyle]}>
            <Text style={[styles.total, { color: colors.textPrimary }]} accessibilityLabel={`Total ${formatPrice(total, currency)}`}>{formatPrice(total, currency)}</Text>
          </Animated.View>
        </View>
        {savings > 0 ? (
          <Animated.View entering={FadeIn.duration(200)} style={[styles.save, { backgroundColor: colors.highlight + '1F' }]}>
            <Tag size={13} weight="fill" color={colors.highlight} />
            <Text style={[styles.saveText, { color: colors.highlight }]}>You save {formatPrice(savings, currency)}</Text>
          </Animated.View>
        ) : null}
      </View>
      <PressableScale
        onPress={disabled || adding ? undefined : () => { buzz('medium'); (allInCart ? onViewCart : onAdd)(); }}
        accessibilityRole="button" accessibilityLabel={!purchaseEnabled ? 'Preview products only. SLICKO catalogue and cart are not connected yet.' : disabled ? 'Add selected items to cart, select at least one item' : cta}
        accessibilityState={{ disabled, busy: adding }} style={[styles.ctaWrap, disabled && { opacity: 0.45 }]}
      >
        <LinearGradient colors={disabled ? [colors.textMuted, colors.textMuted] : [brand.gradientPink, brand.orange]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.cta}>
          {adding ? <ActivityIndicator color="#fff" /> : (
            <Animated.View key={cta} entering={FadeIn.duration(180)} style={styles.ctaInner}>
              <ShoppingBag size={19} weight="fill" color="#fff" />
              <Text numberOfLines={1} style={[styles.ctaText, narrow && { fontSize: 12.5, letterSpacing: 0.5 }]}>{cta}</Text>
            </Animated.View>
          )}
        </LinearGradient>
      </PressableScale>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: StyleSheet.hairlineWidth * 2, borderBottomWidth: 0, paddingHorizontal: 20, paddingTop: 14, zIndex: 30, alignItems: 'center' },
  col: { width: '100%', maxWidth: 560, gap: 12 },
  sum: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  caption: { fontSize: 12, fontWeight: '600' },
  total: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.5 },
  save: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 14, paddingHorizontal: 10, height: 30 },
  saveText: { fontSize: 12, fontWeight: '700' },
  ctaWrap: { borderRadius: 27 },
  cta: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  ctaInner: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  ctaText: { color: '#fff', fontSize: 14.5, fontWeight: '800', letterSpacing: 1.1 },
});
