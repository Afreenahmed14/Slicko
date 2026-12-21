import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { FilmReel, WarningCircle } from 'phosphor-react-native';
import { useRef, useState, type ComponentRef } from 'react';
import { Image, ScrollView, Share, StyleSheet, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated, { FadeInDown, FadeInUp, FadeOutUp } from 'react-native-reanimated';

import { Skeleton } from '../../src/components/common/Skeleton';
import { RemoteSection } from '../../src/components/home/RemoteSection';
import { ArtImage } from '../../src/components/home/ArtImage';
import { discountOf } from '../../src/components/productDetails/variantUtils';
import { AddedToCartOverlay } from '../../src/components/vibes/AddedToCartOverlay';
import { ComboHeader } from '../../src/components/vibes/ComboHeader';
import { ComboProductCard } from '../../src/components/vibes/ComboProductCard';
import { ComboSummaryBar } from '../../src/components/vibes/ComboSummaryBar';
import { OutfitTryOn } from '../../src/components/vibes/OutfitTryOn';
import { RecommendedReels } from '../../src/components/vibes/RecommendedReels';
import { GLASS, SectionHeading, buzz, serif } from '../../src/components/vibes/vibesUi';
import { useComboCart, type ComboAddResult } from '../../src/hooks/useComboCart';
import { useComboSelection } from '../../src/hooks/useComboSelection';
import { useRemote } from '../../src/hooks/useRemote';
import { getReel } from '../../src/services/explore';
import { getComboLines, recallReel } from '../../src/services/vibes';
import { wishlistStore } from '../../src/store/persistedSet';
import { brand } from '../../src/theme/colors';
import { GUTTER } from '../../src/theme/spacing';
import { useTheme } from '../../src/theme/theme';
import type { Reel } from '../../src/types/explore';
import type { ComboLine } from '../../src/types/vibes';
import { formatPrice } from '../../src/utils/format';

const TITLE = 'Complete the look';
const MAX_W = 560; // keeps the editorial layout tidy on tablets / web

function ComboBody({ reel, lines }: { reel: Reel; lines: ComboLine[] }) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const sel = useComboSelection(lines);
  const cart = useComboCart();
  const wish = wishlistStore.use();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const y = useRef<Record<string, number>>({});
  const listY = useRef(0);
  const [attention, setAttention] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<ComboAddResult | null>(null);
  const [barH, setBarH] = useState(150);
  const [headerH, setHeaderH] = useState(96);
  const [scrolled, setScrolled] = useState(false);
  const [more, setMore] = useState(false);

  const name = reel.outfit?.name ?? reel.title;
  const about = reel.outfit?.description ?? reel.caption;
  const ids = lines.map((l) => l.product.id);
  const allSaved = ids.length > 0 && ids.every((id) => wish.items.includes(id));
  const buyable = sel.views.filter((v) => !v.unavailable);
  const allTotal = buyable.reduce((t, v) => t + v.price, 0);
  const allMrp = buyable.reduce((t, v) => t + (v.mrp ?? v.price), 0);
  const allSave = Math.max(0, allMrp - allTotal);
  const currency = sel.totals.currency;
  const previewOnly = lines.some((line) => line.product.id.startsWith('dummyjson-'));
  const excluded = sel.views.filter((v) => !sel.isSelected(v.id));
  const allInCart = sel.selected.length > 0 && sel.selected.every((v) => cart.isInCart(v.id, sel.choices[v.id]));

  const contentW = Math.min(width, MAX_W);
  const heroW = contentW - GUTTER * 2;
  const heroH = Math.min(Math.round(heroW * 1.3), Math.round(height * 0.56));

  const toggleWishlist = () => (allSaved ? ids : ids.filter((id) => !wish.items.includes(id))).forEach((id) => wishlistStore.toggle(id));

  const onAdd = async () => {
    const issue = sel.firstIssue();
    if (issue) {
      setAttention(issue.id);
      setNotice(`${issue.message.replace(/\.$/, '')} for ${issue.name}`);
      buzz('medium');
      scroll.current?.scrollTo({ y: Math.max(0, listY.current + (y.current[issue.id] ?? 0) - 84), animated: true });
      return;
    }
    setAttention(null);
    setNotice(null);
    const res = await cart.addSelected(sel.selected, sel.choices);
    if (res && (res.added.length || res.failed.length)) setDone(res);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const s = e.nativeEvent.contentOffset.y > 8;
    if (s !== scrolled) setScrolled(s);
  };

  return (
    <View style={{ flex: 1 }}>
      <ComboHeader title={TITLE} saved={allSaved} onWishlist={toggleWishlist} scrolled={scrolled} onHeight={setHeaderH}
        onShare={() => { Share.share({ message: `${name} — shop this complete look on SLICKO` }).catch(() => {}); }} />
      {notice ? (
        <Animated.View entering={FadeInUp.duration(220)} exiting={FadeOutUp.duration(160)} style={[styles.notice, { top: headerH + 6, backgroundColor: colors.accent }]} accessibilityLiveRegion="assertive">
          <WarningCircle size={18} weight="fill" color="#fff" />
          <Text style={styles.noticeText}>{notice}</Text>
        </Animated.View>
      ) : null}

      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={32} showsVerticalScrollIndicator={false}
        contentContainerStyle={{ alignItems: 'center', paddingTop: 8, paddingBottom: barH + 28 }}>
        <View style={{ width: contentW, gap: 28 }}>
          {/* ── Outfit showcase ─────────────────────────────── */}
          <Animated.View entering={FadeInDown.duration(380)} style={{ paddingHorizontal: GUTTER, gap: 16 }}>
            <View style={[styles.hero, { height: heroH }]}>
              <ArtImage image={reel} icon={FilmReel} iconSize={56} label={`Outfit preview: ${name}`} style={StyleSheet.absoluteFill} />
              <LinearGradient colors={['rgba(8,15,43,0.35)', 'transparent']} style={styles.heroTopShade} pointerEvents="none" />
              <LinearGradient colors={['transparent', 'rgba(8,15,43,0.82)']} style={styles.heroShade} pointerEvents="none" />
              <View style={styles.heroPill}><Text style={styles.heroPillText}>{lines.length} PIECE{lines.length === 1 ? '' : 'S'} · COMPLETE OUTFIT</Text></View>
              <View style={styles.heroCopy} pointerEvents="none">
                <Text style={styles.heroEyebrow}>THE LOOK</Text>
                <Text numberOfLines={3} accessibilityRole="header" style={[styles.heroName, { fontFamily: serif }]}>{name}</Text>
              </View>
            </View>

            {reel.creator ? (
              <View style={styles.creator}>
                <LinearGradient colors={[brand.gradientPink, brand.orange]} style={styles.ring}>
                  <View style={[styles.ringGap, { backgroundColor: colors.background }]}>
                    {reel.creator.avatarUrl ? <Image source={{ uri: reel.creator.avatarUrl }} style={styles.avatar} /> : (
                      <LinearGradient colors={[brand.gradientPink, brand.orange]} style={[styles.avatar, styles.avatarFb]}><Text style={styles.avatarLetter}>{reel.creator.name.slice(0, 1).toUpperCase()}</Text></LinearGradient>
                    )}
                  </View>
                </LinearGradient>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.styledBy, { color: colors.textMuted }]}>STYLED BY</Text>
                  <Text numberOfLines={1} style={[styles.creatorName, { color: colors.textPrimary }]}>{reel.creator.name}{reel.creator.handle ? <Text style={{ color: colors.textMuted, fontWeight: '400' }}>{`  ${reel.creator.handle}`}</Text> : null}</Text>
                </View>
              </View>
            ) : null}

            {about ? (
              <View style={{ gap: 4 }}>
                <Text numberOfLines={more ? undefined : 3} style={[styles.about, { color: colors.textSecondary }]}>{about}</Text>
                {about.length > 130 ? <Text onPress={() => setMore((m) => !m)} accessibilityRole="button" style={[styles.more, { color: colors.accent }]}>{more ? 'Show less' : 'Read more'}</Text> : null}
              </View>
            ) : null}

            {previewOnly ? (
              <View style={[styles.previewNotice, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.previewNoticeTitle, { color: colors.textPrimary }]}>TEMPORARY PRODUCT PREVIEW</Text>
                <Text style={[styles.previewNoticeBody, { color: colors.textSecondary }]}>These items come from an external demo catalogue. They are for outfit discovery only and cannot be purchased through SLICKO yet.</Text>
              </View>
            ) : null}

            <View style={[styles.priceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.priceLabel, { color: colors.textMuted }]}>FULL LOOK · ALL {buyable.length} PIECES</Text>
                <View style={styles.priceRow}>
                  <Text style={[styles.priceBig, { color: colors.textPrimary }]}>{formatPrice(allTotal, currency)}</Text>
                  {allSave > 0 ? <Text style={[styles.priceMrp, { color: colors.textMuted }]}>{formatPrice(allMrp, currency)}</Text> : null}
                </View>
              </View>
              {allSave > 0 ? <View style={[styles.saveTag, { backgroundColor: colors.highlight + '1F' }]}><Text style={[styles.saveText, { color: colors.highlight }]}>SAVE {discountOf(allTotal, allMrp)}%</Text></View> : null}
            </View>
          </Animated.View>

          {/* ── Product collection ──────────────────────────── */}
          <View style={{ paddingHorizontal: GUTTER, gap: 14 }} onLayout={(e) => { listY.current = e.nativeEvent.layout.y; }}>
            <SectionHeading eyebrow="CURATED PIECES" title="Shop the look"
              right={<View style={[styles.count, { backgroundColor: colors.accent + '1A' }]}><Text style={[styles.countText, { color: colors.accent }]} accessibilityLiveRegion="polite">{sel.totals.count}/{lines.length} selected</Text></View>} />
            <Text style={[styles.hint, { color: colors.textSecondary }]}>Tap the circle to include or skip a piece — your total updates instantly.</Text>
            {sel.views.map((v, i) => (
              <Animated.View key={v.id} entering={FadeInDown.delay(Math.min(i, 5) * 60).duration(320)} onLayout={(e) => { y.current[v.id] = e.nativeEvent.layout.y; }}>
                <ComboProductCard
                  view={v} selected={sel.isSelected(v.id)} choice={sel.choices[v.id]} inCart={cart.isInCart(v.id, sel.choices[v.id])}
                  attention={attention === v.id}
                  onToggle={sel.toggle}
                  onSize={(id, s) => { sel.setSize(id, s); setNotice(null); setAttention(null); }}
                  onColour={(id, c) => { sel.setColour(id, c); setNotice(null); setAttention(null); }}
                />
              </Animated.View>
            ))}
          </View>

          <OutfitTryOn reelId={reel.id} selected={sel.selected} excluded={excluded} choices={sel.choices} />
          <RecommendedReels reelId={reel.id} />
        </View>
      </ScrollView>

      <ComboSummaryBar count={sel.totals.count} total={sel.totals.total} savings={sel.totals.savings} unavailable={sel.totals.unavailable} currency={currency} adding={cart.adding} allInCart={allInCart} purchaseEnabled={!previewOnly} onAdd={onAdd} onViewCart={() => router.push('/cart')} onHeight={setBarH} />
      {done ? <AddedToCartOverlay added={done.added.length} failed={done.failed} onViewCart={() => { setDone(null); router.push('/cart'); }} onClose={() => setDone(null)} onRetry={() => { setDone(null); void onAdd(); }} /> : null}
    </View>
  );
}

/** Loading placeholder that mirrors the real layout, so nothing jumps when content arrives. */
function ComboSkeleton() {
  const { width, height } = useWindowDimensions();
  const contentW = Math.min(width, MAX_W);
  const heroW = contentW - GUTTER * 2;
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: contentW, paddingHorizontal: GUTTER, gap: 16, paddingTop: 8 }}>
        <Skeleton style={{ height: Math.min(Math.round(heroW * 1.3), Math.round(height * 0.56)), borderRadius: 26 }} />
        <Skeleton style={{ height: 40, width: '60%', borderRadius: 20 }} />
        <Skeleton style={{ height: 64, borderRadius: 18 }} />
        {[0, 1, 2].map((i) => <Skeleton key={i} style={{ height: 160, borderRadius: 18 }} />)}
      </View>
    </View>
  );
}

/** PAGE 2 — dedicated Combo Shopping Page for one reel's complete outfit. */
export default function ComboScreen() {
  const { reelId } = useLocalSearchParams<{ reelId: string }>();
  const { colors } = useTheme();
  const id = String(reelId);
  const state = useRemote(async () => {
    const reel = (await getReel(id).catch(() => undefined)) ?? recallReel(id);
    if (!reel) throw new Error('missing');
    return { reel, lines: await getComboLines(reel.products) };
  });
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
      {state.data ? <ComboBody key={state.data.reel.id} reel={state.data.reel} lines={state.data.lines} /> : (
        <View style={{ flex: 1 }}>
          <ComboHeader title={TITLE} />
          <ScrollView showsVerticalScrollIndicator={false}>
            {state.status === 'loading' ? <ComboSkeleton /> : <RemoteSection state={state} skeletonHeight={420}>{() => null}</RemoteSection>}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  previewNotice: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 5 },
  previewNoticeTitle: { fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  previewNoticeBody: { fontSize: 12.5, lineHeight: 18 },
  notice: { position: 'absolute', left: GUTTER, right: GUTTER, zIndex: 40, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  noticeText: { color: '#fff', fontWeight: '700', fontSize: 13, flex: 1 },
  hero: { borderRadius: 26, overflow: 'hidden', backgroundColor: brand.navy },
  heroTopShade: { position: 'absolute', top: 0, left: 0, right: 0, height: 90 },
  heroShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' },
  heroPill: { position: 'absolute', left: 14, top: 14, backgroundColor: GLASS.bg, borderColor: GLASS.border, borderWidth: 1, borderRadius: 16, paddingHorizontal: 11, height: 28, justifyContent: 'center' },
  heroPillText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1.3 },
  heroCopy: { position: 'absolute', left: 18, right: 18, bottom: 18, gap: 4 },
  heroEyebrow: { color: '#FFD1E5', fontSize: 10.5, fontWeight: '800', letterSpacing: 2 },
  heroName: { color: '#fff', fontSize: 30, lineHeight: 35, fontWeight: '700', letterSpacing: -0.5 },
  creator: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ring: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  ringGap: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 38, height: 38, borderRadius: 19 },
  avatarFb: { alignItems: 'center', justifyContent: 'center' },
  avatarLetter: { color: '#fff', fontWeight: '800', fontSize: 15 },
  styledBy: { fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  creatorName: { fontSize: 15, fontWeight: '700', marginTop: 1 },
  about: { fontSize: 14.5, lineHeight: 22 },
  more: { fontSize: 13, fontWeight: '700' },
  priceCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  priceLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 3 },
  priceBig: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  priceMrp: { fontSize: 13.5, textDecorationLine: 'line-through' },
  saveTag: { borderRadius: 12, paddingHorizontal: 11, height: 30, justifyContent: 'center' },
  saveText: { fontSize: 11.5, fontWeight: '800', letterSpacing: 0.6 },
  count: { borderRadius: 14, paddingHorizontal: 11, height: 28, justifyContent: 'center', marginBottom: 2 },
  countText: { fontSize: 12, fontWeight: '700' },
  hint: { fontSize: 13, lineHeight: 18, marginTop: -6 },
});
