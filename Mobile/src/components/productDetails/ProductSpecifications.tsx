import { CaretDown } from 'phosphor-react-native';
import { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { ProductDetails } from '../../types/productDetails';

type Section = { id: string; title: string; body: React.ReactNode };

function Item({ title, children, open, onToggle }: { title: string; children: React.ReactNode; open: boolean; onToggle: () => void }) {
  const { colors, typography } = useTheme();
  const r = useSharedValue(open ? 1 : 0);
  r.value = withTiming(open ? 1 : 0, { duration: 220 });
  const caret = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value * 180}deg` }] }));
  return (
    <View style={[styles.item, { borderBottomColor: colors.border }]}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={title} style={styles.head}>
        <Text style={[typography.heading, { fontSize: 15, color: colors.textPrimary, flex: 1 }]}>{title}</Text>
        <Animated.View style={caret}><CaretDown size={18} color={colors.textSecondary} weight="bold" /></Animated.View>
      </Pressable>
      {open ? <Animated.View entering={FadeIn.duration(200)} style={{ paddingBottom: 16 }}>{children}</Animated.View> : null}
    </View>
  );
}

export const ProductSpecifications = memo(function ProductSpecifications({ product: p }: { product: ProductDetails }) {
  const { colors } = useTheme();
  const [openId, setOpenId] = useState<string | null>(null);
  const txt = (s: string) => <Text style={{ color: colors.textSecondary, fontSize: 14.5, lineHeight: 22 }}>{s}</Text>;
  const sections: Section[] = [];
  if (p.description) sections.push({ id: 'desc', title: 'Product Description', body: txt(p.description) });
  if (p.specifications?.length) sections.push({
    id: 'spec', title: 'Product Specifications',
    body: <View style={{ gap: 10 }}>{p.specifications.map((s) => (
      <View key={s.label} style={{ flexDirection: 'row', gap: 12 }}>
        <Text style={{ width: '38%', color: colors.textMuted, fontSize: 13.5 }}>{s.label}</Text>
        <Text style={{ flex: 1, color: colors.textPrimary, fontSize: 13.5, fontWeight: '600' }}>{s.value}</Text>
      </View>))}</View>,
  });
  if (p.material) sections.push({ id: 'mat', title: 'Material & Fabric', body: txt(p.material) });
  if (p.careInstructions?.length) sections.push({ id: 'care', title: 'Wash & Care', body: <View style={{ gap: 6 }}>{p.careInstructions.map((c, i) => <Text key={i} style={{ color: colors.textSecondary, fontSize: 14.5, lineHeight: 22 }}>•  {c}</Text>)}</View> });
  const ship = [p.shippingInfo, p.returnPolicy, p.warranty].filter(Boolean) as string[];
  if (ship.length) sections.push({ id: 'ship', title: 'Shipping & Returns', body: <View style={{ gap: 8 }}>{ship.map((s, i) => <View key={i}>{txt(s)}</View>)}</View> });
  if (p.seller) sections.push({ id: 'seller', title: 'Seller Information', body: txt(`${p.seller.name}${p.seller.rating ? ` · rated ${p.seller.rating.toFixed(1)}/5` : ''}${p.seller.ratingCount ? ` from ${p.seller.ratingCount.toLocaleString('en-IN')} ratings` : ''}`) });
  if (!sections.length) return null;
  return (
    <View style={{ marginHorizontal: GUTTER, marginTop: 14 }}>
      {sections.map((s) => <Item key={s.id} title={s.title} open={openId === s.id} onToggle={() => setOpenId(openId === s.id ? null : s.id)}>{s.body}</Item>)}
    </View>
  );
});
const styles = StyleSheet.create({
  item: { borderBottomWidth: StyleSheet.hairlineWidth * 2 },
  head: { flexDirection: 'row', alignItems: 'center', minHeight: 54 },
});
