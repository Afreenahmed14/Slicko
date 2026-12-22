import { LinearGradient } from 'expo-linear-gradient';
import { ShareFat, Tag } from 'phosphor-react-native';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, FlatList, Image, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, useReducedMotion, withTiming } from 'react-native-reanimated';

import { EmptyState } from '../../components/common/EmptyState';
import { PressableScale } from '../../components/common/PressableScale';
import { SubScreen } from '../../components/common/SubScreen';
import { IconBadge } from '../../components/profile/IconBadge';
import { OffersOpeningAnimation } from '../../components/profile/OffersOpeningAnimation';
import { lavender, softPink } from '../../components/profile/tokens';
import { getAvailableCoupons } from '../../services/coupon';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { Coupon } from '../../types/cart';

type Filter = 'all' | 'available' | 'expiring';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'available', label: 'Available now' },
  { id: 'expiring', label: 'Expiring soon' },
];
const WEEK = 7 * 24 * 3600 * 1000;

const expiryMs = (c: Coupon) => (c.expiresAt ? new Date(c.expiresAt).getTime() : NaN);
const matches = (c: Coupon, f: Filter) => {
  if (f === 'available') return !c.ineligibleReason;
  if (f === 'expiring') {
    const left = expiryMs(c) - Date.now();
    return left >= 0 && left <= WEEK;
  }
  return true;
};
const validTill = (c: Coupon) =>
  Number.isNaN(expiryMs(c)) ? null : `Valid till ${new Date(expiryMs(c)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;

/**
 * Shopping bag that drops in with a bounce, sways, and lets two coupons peek out of the top, with sparkles twinkling.
 * Layers (back to front): coupons, bag. Everything is transparent PNG, so it works on the light and dark banner.
 */
function BagArt({ still }: { still: boolean }) {
  const drop = useSharedValue(still ? 1 : 0);
  const rise = useSharedValue(still ? 1 : 0);
  const sway = useSharedValue(0.5);
  const twinkle = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!still) {
      drop.value = withSpring(1, { damping: 8, stiffness: 110 });
      rise.value = withDelay(700, withRepeat(withSequence(
        withTiming(1, { duration: 1000, easing: Easing.out(Easing.back(1.6)) }),
        withTiming(1, { duration: 2400 }),
        withTiming(0, { duration: 800, easing: Easing.in(Easing.cubic) }),
        withTiming(0, { duration: 500 }),
      ), -1));
      sway.value = withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true);
      twinkle.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) }), -1, true);
    }
    return () => {
      [drop, rise, sway, twinkle].forEach(cancelAnimation);
    };
  }, [still, drop, rise, sway, twinkle]);

  const bag = useAnimatedStyle(() => ({
    opacity: Math.min(1, drop.value * 2),
    transform: [{ translateY: (1 - drop.value) * -80 }, { rotate: `${(sway.value - 0.5) * 4}deg` }],
  }));
  const blue = useAnimatedStyle(() => ({ opacity: drop.value, transform: [{ translateY: -rise.value * 46 }, { rotate: `${-rise.value * 10}deg` }] }));
  const orange = useAnimatedStyle(() => ({ opacity: drop.value, transform: [{ translateY: -rise.value * 32 }, { rotate: `${rise.value * 10}deg` }] }));
  const useStar = (phase: number) =>
    useAnimatedStyle(() => {
      const t = phase ? 1 - twinkle.value : twinkle.value;
      return { opacity: 0.35 + t * 0.65, transform: [{ scale: 0.5 + t * 0.6 }, { rotate: `${t * 40}deg` }] };
    });
  const s1 = useStar(0);
  const s2 = useStar(1);
  const s3 = useStar(0);

  return (
    <View style={styles.art} accessible={false} importantForAccessibility="no-hide-descendants">
      <Animated.Image source={require('../../assets/images/offers-ticket-blue.png')} resizeMode="contain" style={[styles.ticketImg, { left: 34 }, blue]} />
      <Animated.Image source={require('../../assets/images/offers-ticket-orange.png')} resizeMode="contain" style={[styles.ticketImg, { left: 54 }, orange]} />
      <Animated.Image source={require('../../assets/images/offers-bag.png')} resizeMode="contain" style={[styles.bagImg, bag]} />
      <Animated.Image source={require('../../assets/images/offers-sparkle.png')} style={[styles.spark, { left: 4, top: 18, width: 14, height: 14, tintColor: brand.yellow }, s1]} />
      <Animated.Image source={require('../../assets/images/offers-sparkle.png')} style={[styles.spark, { right: 2, top: 6, width: 18, height: 18, tintColor: brand.orange }, s2]} />
      <Animated.Image source={require('../../assets/images/offers-sparkle.png')} style={[styles.spark, { right: 6, top: 74, width: 11, height: 11, tintColor: brand.gradientPink }, s3]} />
    </View>
  );
}

/** Pink banner with the animated bag on the right. */
function Banner() {
  const { colors, typography, isDark } = useTheme();
  const [still, setStill] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {});
  }, []);
  return (
    <View style={[styles.banner, { borderColor: colors.border }]}>
      <LinearGradient colors={isDark ? [colors.surfaceMuted, colors.surface] : [softPink, lavender]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={[typography.title, { color: colors.textPrimary }]}>Apply coupons to save more</Text>
        <Text style={[typography.body, { color: colors.textSecondary, marginTop: 6 }]}>Get your favourites for less</Text>
      </View>
      <BagArt still={still} />
    </View>
  );
}

/** Ticket-style coupon: offer on top, torn divider, code underneath. */
function CouponCard({ c, index }: { c: Coupon; index: number }) {
  const { colors, typography, isDark } = useTheme();
  const usable = !c.ineligibleReason;
  const till = validTill(c);
  const top = usable ? (isDark ? [colors.surfaceMuted, colors.surface] : [softPink, lavender]) : [colors.surfaceMuted, colors.surface];
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 70).duration(380)} style={[styles.ticket, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <LinearGradient colors={top as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.top}>
        <IconBadge icon={Tag} size={46} active={usable} />
        <View style={{ flex: 1 }}>
          <Text style={[typography.heading, { color: colors.textPrimary }]}>{c.title}</Text>
          {c.description ? <Text numberOfLines={2} style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]}>{c.description}</Text> : null}
          {till ? <Text style={[typography.caption, { color: colors.textMuted, marginTop: 6 }]}>{till}</Text> : null}
        </View>
      </LinearGradient>

      <View style={styles.tear}>
        <View style={[styles.dash, { borderColor: colors.border }]} />
        <View style={[styles.notch, { left: -9, backgroundColor: colors.canvasBottom, borderColor: colors.border }]} />
        <View style={[styles.notch, { right: -9, backgroundColor: colors.canvasBottom, borderColor: colors.border }]} />
      </View>

      <View style={styles.bottom}>
        <View style={[styles.code, { borderColor: usable ? colors.accent : colors.border }]}>
          <Text style={[typography.heading, { color: usable ? colors.accent : colors.textMuted, fontSize: 15, letterSpacing: 1 }]}>{c.code}</Text>
        </View>
        <Text numberOfLines={2} style={[typography.caption, styles.status, { color: usable ? colors.textSecondary : colors.accent }]}>
          {usable ? 'Apply at checkout' : c.ineligibleReason}
        </Text>
        <PressableScale
          scaleTo={0.88}
          onPress={() => Share.share({ message: `Use code ${c.code} at SLICKO checkout` }).catch(() => {})}
          accessibilityRole="button"
          accessibilityLabel={`Share code ${c.code}`}
          hitSlop={8}
          style={[styles.share, { backgroundColor: colors.surfaceMuted }]}
        >
          <ShareFat size={18} color={colors.accent} />
        </PressableScale>
      </View>
    </Animated.View>
  );
}

/** Coupons & Offers: banner, filter chips, then coupons as tickets. */
export default function OffersScreen() {
  const { colors, typography } = useTheme();
  const [items, setItems] = useState<Coupon[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  // Opening animation first, then the page. With reduced motion the page shows straight away.
  const reduced = useReducedMotion();
  const [intro, setIntro] = useState(!reduced);
  const [revealed, setRevealed] = useState(reduced);
  const run = useCallback(() => {
    setFailed(false);
    getAvailableCoupons().then(setItems).catch(() => setFailed(true));
  }, []);
  useEffect(run, [run]);
  const shown = items?.filter((c) => matches(c, filter)) ?? [];

  const header = (
    <View style={{ gap: 14 }}>
      <Banner />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => {
          const on = filter === f.id;
          return (
            <PressableScale
              key={f.id}
              scaleTo={0.95}
              onPress={() => setFilter(f.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[styles.chip, { backgroundColor: on ? colors.accent : colors.surface, borderColor: on ? colors.accent : colors.border }]}
            >
              <Text style={[typography.caption, { color: on ? colors.onAccent : colors.textPrimary, fontWeight: '700' }]}>{f.label}</Text>
            </PressableScale>
          );
        })}
      </ScrollView>
      {items?.length ? <Text accessibilityRole="header" style={[typography.heading, { color: colors.textPrimary }]}>Your coupons ({shown.length})</Text> : null}
    </View>
  );

  return (
    <SubScreen title="Coupons & Offers">
      {!revealed ? null : failed ? (
        <EmptyState icon={Tag} title="Couldn’t load" message="Check your connection and try again." actionLabel="Retry" onAction={run} />
      ) : !items ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(c) => c.code}
          contentContainerStyle={styles.list}
          ListHeaderComponent={header}
          ListEmptyComponent={<EmptyState icon={Tag} title={items.length ? 'No coupons here' : 'No coupons right now'} message={items.length ? 'Try another filter.' : undefined} />}
          renderItem={({ item, index }) => <CouponCard c={item} index={index} />}
        />
      )}
      {intro ? <OffersOpeningAnimation onReveal={() => setRevealed(true)} onDone={() => setIntro(false)} /> : null}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  list: { padding: GUTTER - 4, gap: 14, paddingBottom: 40 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 22, borderWidth: 1, overflow: 'hidden', paddingLeft: 18, paddingRight: 8, paddingVertical: 14 },
  art: { width: 150, height: 132 },
  bagImg: { position: 'absolute', bottom: 0, left: 27, width: 96, height: 110 },
  ticketImg: { position: 'absolute', top: 62, width: 64, height: 36 },
  spark: { position: 'absolute' },
  chips: { gap: 8, paddingVertical: 2 },
  chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 9 },
  ticket: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  top: { flexDirection: 'row', gap: 14, padding: 16, alignItems: 'flex-start' },
  tear: { height: 18, justifyContent: 'center' },
  dash: { marginHorizontal: 14, borderTopWidth: 1.5, borderStyle: 'dashed' },
  notch: { position: 'absolute', top: 0, width: 18, height: 18, borderRadius: 9, borderWidth: 1 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 14, paddingTop: 2 },
  code: { borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  status: { flex: 1 },
  share: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
