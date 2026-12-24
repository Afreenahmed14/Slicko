import { router } from 'expo-router';
import { Check, Star } from 'phosphor-react-native';
import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { PressableScale } from '../common/PressableScale';
import { compact } from '../explore/TrendingLooks';
import { ArtImage } from '../home/ArtImage';
import { sizesFor, discountOf } from '../productDetails/variantUtils';
import { buzz } from './vibesUi';
import { brand } from '../../theme/colors';
import { elevation, useTheme } from '../../theme/theme';
import type { LineChoice, LineView } from '../../types/vibes';
import { formatPrice } from '../../utils/format';

const label = (v: LineView) => {
  const c = `${v.line.product.category ?? ''} ${v.line.product.name}`.toLowerCase();
  if (/jewel|earring|necklace|ring|bracelet/.test(c)) return 'JEWELLERY';
  if (/watch/.test(c)) return 'WATCH';
  switch (v.line.product.slot) {
    case 'footwear': return 'FOOTWEAR';
    case 'bags': return 'HANDBAG';
    case 'accessories': return 'ACCESSORY';
    default: return /trouser|jean|pant|skirt|short|bottom/.test(c) ? 'BOTTOM WEAR' : 'OUTFIT';
  }
};

const IMG_W = 104;
const IMG_H = 138; // 3:4 — identical for every card, whatever the source photo

type Props = {
  view: LineView;
  selected: boolean;
  choice: LineChoice;
  inCart: boolean;
  /** Highlights the missing size/colour after a failed "add to cart". */
  attention: boolean;
  onToggle: (id: string) => void;
  onSize: (id: string, size: string) => void;
  onColour: (id: string, colourId: string) => void;
};

export const ComboProductCard = memo(function ComboProductCard({ view, selected, choice, inCart, attention, onToggle, onSize, onColour }: Props) {
  const theme = useTheme();
  const { colors } = theme;
  const p = view.line.product;
  const d = view.line.details;
  const sizes = d ? sizesFor(d, view.colour) : [];
  const colours = d?.colours ?? [];
  const pct = discountOf(view.price, view.mrp);
  const img = { imageUrl: view.colour?.images?.[0] ?? d?.images?.[0] ?? p.imageUrl, imageKey: p.imageKey };
  const rating = d?.rating ?? p.rating;
  const off = view.unavailable;
  const needColour = attention && colours.length > 0 && !view.colour;
  const needSize = attention && sizes.length > 0 && !choice.size;
  const needs = needColour || needSize;

  // Selection feedback: the content dims (never disappears) and the check pops.
  const dim = useSharedValue(selected ? 1 : 0.5);
  const pop = useSharedValue(1);
  const shake = useSharedValue(0);
  useEffect(() => {
    dim.set(withTiming(selected ? 1 : 0.5, { duration: 200 }));
    pop.set(withSequence(withSpring(selected ? 1.25 : 0.9, { damping: 8, stiffness: 420 }), withSpring(1, { damping: 12 })));
  }, [selected, dim, pop]);
  useEffect(() => {
    if (attention && needs) shake.set(withSequence(withTiming(-7, { duration: 50 }), withRepeat(withTiming(7, { duration: 90 }), 4, true), withTiming(0, { duration: 60 })));
  }, [attention, needs, shake]);
  const dimStyle = useAnimatedStyle(() => ({ opacity: dim.value }));
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const open = () => router.push({ pathname: '/product/[id]', params: { id: p.id } });
  const border = needs ? colors.accent : selected ? colors.accent : colors.border;

  return (
    <Animated.View style={[styles.card, selected && !off ? elevation(theme, 1) : null, { backgroundColor: colors.surface, borderColor: border }, shakeStyle]}>
      <Animated.View style={[styles.row, dimStyle]}>
        <PressableScale onPress={open} accessibilityRole="button" accessibilityLabel={`View details of ${p.name}`} scaleTo={0.98}>
          <View style={styles.imgWrap}>
            <ArtImage image={img} studio label={p.name} style={styles.img} />
            {off ? <View style={styles.soldScrim} pointerEvents="none"><View style={styles.soldPill}><Text style={styles.soldText}>{(view.unavailableReason ?? 'Unavailable').toUpperCase()}</Text></View></View> : null}
            {rating ? (
              <View style={styles.rating} pointerEvents="none">
                <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
                <Star size={10} weight="fill" color={brand.yellow} />
                {d?.reviewCount ? <><View style={styles.ratingDiv} /><Text style={styles.ratingCount}>{compact(d.reviewCount)}</Text></> : null}
              </View>
            ) : null}
          </View>
        </PressableScale>

        <View style={styles.info}>
          <Text style={[styles.slot, { color: colors.textMuted }]}>{label(view)}</Text>
          {d?.brand ? <Text numberOfLines={1} style={[styles.brandName, { color: colors.textPrimary }]}>{d.brand}</Text> : null}
          <Text numberOfLines={2} onPress={open} style={[d?.brand ? styles.nameSub : styles.nameMain, { color: d?.brand ? colors.textSecondary : colors.textPrimary }]}>{p.name}</Text>
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.textPrimary }]}>{formatPrice(view.price, p.currency)}</Text>
            {view.mrp ? <Text style={[styles.mrp, { color: colors.textMuted }]}>{formatPrice(view.mrp, p.currency)}</Text> : null}
            {pct > 0 ? <Text style={[styles.off, { color: colors.highlight }]}>({pct}% OFF)</Text> : null}
          </View>
          {inCart ? <View style={[styles.statusPill, { backgroundColor: colors.accent + '1A' }]}><Check size={11} weight="bold" color={colors.accent} /><Text style={[styles.statusText, { color: colors.accent }]}>In your cart</Text></View> : null}
        </View>
      </Animated.View>

      {/* Selection control — always at full strength so the state is obvious. */}
      <PressableScale
        onPress={off ? undefined : () => { buzz(); onToggle(view.id); }}
        accessibilityRole="checkbox" accessibilityLabel={p.name} accessibilityHint={off ? 'Unavailable' : selected ? 'Included in your outfit. Double tap to remove.' : 'Not included. Double tap to add.'}
        accessibilityState={{ checked: selected, disabled: off }}
        hitSlop={12} scaleTo={0.88} style={styles.checkHit}
      >
        <Animated.View style={[styles.check, selected ? { backgroundColor: colors.accent, borderColor: '#fff' } : { backgroundColor: 'rgba(255,255,255,0.92)', borderColor: colors.textMuted }, off && { opacity: 0.45 }, checkStyle]}>
          {selected ? <Check size={14} weight="bold" color="#fff" /> : null}
        </Animated.View>
      </PressableScale>

      {!off && (colours.length > 0 || sizes.length > 0) ? (
        <Animated.View style={[styles.options, { borderTopColor: colors.border }, dimStyle]}>
          {colours.length > 0 ? (
            <View style={styles.optBlock}>
              <View style={styles.optHead}>
                <Text style={[styles.optLabel, { color: needColour ? colors.accent : colors.textMuted }]}>COLOUR</Text>
                <Text numberOfLines={1} style={[styles.optValue, { color: needColour ? colors.accent : colors.textPrimary }]}>{view.colour ? view.colour.name : needColour ? 'Select one' : ''}</Text>
              </View>
              <View style={styles.swatches}>
                {colours.map((c) => {
                  const on = c.id === choice.colourId;
                  return (
                    <PressableScale key={c.id} onPress={() => { buzz(); onColour(view.id, c.id); }} accessibilityRole="radio" accessibilityLabel={c.name} accessibilityState={{ selected: on }} hitSlop={4} style={[styles.swatchRing, { borderColor: on ? colors.accent : 'transparent' }]}>
                      <View style={[styles.swatch, { backgroundColor: c.hex, borderColor: colors.border }]} />
                    </PressableScale>
                  );
                })}
              </View>
            </View>
          ) : null}
          {sizes.length > 0 ? (
            <View style={styles.optBlock}>
              <View style={styles.optHead}>
                <Text style={[styles.optLabel, { color: needSize ? colors.accent : colors.textMuted }]}>SIZE</Text>
                {needSize ? <Text style={[styles.optValue, { color: colors.accent }]}>Select one</Text> : null}
              </View>
              <View style={styles.sizes}>
                {sizes.map((s) => {
                  const on = s.size === choice.size;
                  const out = s.stock <= 0;
                  return (
                    <PressableScale key={s.size} onPress={out ? undefined : () => { buzz(); onSize(view.id, s.size); }} accessibilityRole="radio" accessibilityLabel={`Size ${s.size}${out ? ', sold out' : ''}`} accessibilityState={{ selected: on, disabled: out }}
                      style={[styles.size, { borderColor: on ? colors.accent : colors.border, backgroundColor: on ? colors.accent : 'transparent', opacity: out ? 0.4 : 1 }]}>
                      <Text style={{ color: on ? colors.onAccent : colors.textPrimary, fontSize: 12.5, fontWeight: '700', textDecorationLine: out ? 'line-through' : 'none' }}>{s.size}</Text>
                    </PressableScale>
                  );
                })}
              </View>
            </View>
          ) : null}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1.5, padding: 12, gap: 12 },
  row: { flexDirection: 'row', gap: 14 },
  imgWrap: { width: IMG_W, height: IMG_H, borderRadius: 12, overflow: 'hidden' },
  img: { width: IMG_W, height: IMG_H },
  soldScrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(8,15,43,0.45)', alignItems: 'center', justifyContent: 'center' },
  soldPill: { backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  soldText: { color: brand.navy, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  rating: { position: 'absolute', left: 6, bottom: 6, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,255,255,0.94)', borderRadius: 8, paddingHorizontal: 6, height: 20 },
  ratingText: { color: brand.navy, fontSize: 10.5, fontWeight: '800' },
  ratingDiv: { width: StyleSheet.hairlineWidth * 2, height: 9, backgroundColor: 'rgba(8,15,43,0.25)', marginHorizontal: 2 },
  ratingCount: { color: brand.navy, fontSize: 10, fontWeight: '600' },
  info: { flex: 1, minWidth: 0, gap: 4, paddingTop: 2 },
  slot: { fontSize: 9.5, fontWeight: '700', letterSpacing: 1.4 },
  brandName: { fontSize: 15, lineHeight: 20, fontWeight: '700', letterSpacing: -0.1 },
  nameMain: { fontSize: 15, lineHeight: 20, fontWeight: '700' },
  nameSub: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap', marginTop: 4 },
  price: { fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  mrp: { fontSize: 12.5, textDecorationLine: 'line-through' },
  off: { fontSize: 12.5, fontWeight: '700' },
  statusPill: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4, borderRadius: 10, paddingHorizontal: 8, height: 22, marginTop: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
  checkHit: { position: 'absolute', left: 21, top: 21 },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.8, alignItems: 'center', justifyContent: 'center' },
  options: { borderTopWidth: StyleSheet.hairlineWidth * 2, paddingTop: 12, gap: 14 },
  optBlock: { gap: 8 },
  optHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  optLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  optValue: { fontSize: 12.5, fontWeight: '600', flexShrink: 1 },
  swatches: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  swatchRing: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 24, height: 24, borderRadius: 12, borderWidth: 1 },
  sizes: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  size: { minWidth: 44, height: 38, borderRadius: 10, borderWidth: 1.3, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
});
