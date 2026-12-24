import { Play, SealCheck, Star, ThumbsUp } from 'phosphor-react-native';
import { memo, useCallback, useEffect, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../../services/apiClient';
import { getReviews, voteReviewHelpful } from '../../services/productDetails';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { useTheme } from '../../theme/theme';
import type { ProductReview, ReviewFilter, ReviewSort, ReviewsPage } from '../../types/productDetails';
import { EmptyState } from '../common/EmptyState';
import { Skeleton } from '../common/Skeleton';
import { ChatCircleText, WarningCircle } from 'phosphor-react-native';

const SORTS: { id: ReviewSort; label: string }[] = [{ id: 'recent', label: 'Most recent' }, { id: 'helpful', label: 'Most helpful' }, { id: 'highest', label: 'Highest' }, { id: 'lowest', label: 'Lowest' }];
const FILTERS: { id: ReviewFilter; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'photos', label: 'With photos' }, { id: 'verified', label: 'Verified' }, { id: 5, label: '5★' }, { id: 4, label: '4★' }, { id: 3, label: '3★' }, { id: 2, label: '2★' }, { id: 1, label: '1★' }];
const FIT_LABEL = { small: 'Runs small', true: 'True to size', large: 'Runs large' } as const;
const PAGE = 4;

const Stars = ({ value, size = 13 }: { value: number; size?: number }) => (
  <View style={{ flexDirection: 'row', gap: 1 }} accessibilityLabel={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} weight={i <= Math.round(value) ? 'fill' : 'regular'} color={brand.yellow} />)}
  </View>
);

export const ProductReviews = memo(function ProductReviews({ productId }: { productId: string }) {
  const { colors, typography } = useTheme();
  const [sort, setSort] = useState<ReviewSort>('recent');
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [page, setPage] = useState<ReviewsPage | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [shown, setShown] = useState(PAGE);
  const [attempt, setAttempt] = useState(0);
  const [votes, setVotes] = useState<Record<string, { voted: boolean; count: number }>>({});

  useEffect(() => {
    let live = true;
    setStatus((s) => (page ? s : 'loading'));
    getReviews(productId, sort, filter)
      .then((p) => live && (setPage(p), setStatus('ready'), setShown(PAGE)))
      .catch(() => live && setStatus('error'));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, sort, filter, attempt]);

  const vote = useCallback(async (r: ProductReview) => {
    const cur = votes[r.id] ?? { voted: false, count: r.helpfulCount ?? 0 };
    const next = { voted: !cur.voted, count: cur.count + (cur.voted ? -1 : 1) };
    setVotes((v) => ({ ...v, [r.id]: next })); // optimistic
    try {
      const res = await voteReviewHelpful(r.id, next.voted);
      if (typeof res?.helpfulCount === 'number') setVotes((v) => ({ ...v, [r.id]: { voted: next.voted, count: res.helpfulCount } }));
    } catch (e) {
      setVotes((v) => ({ ...v, [r.id]: cur })); // roll back
      if (!(e instanceof ApiError)) return;
    }
  }, [votes]);

  const heading = <Text style={[typography.title, { color: colors.textPrimary, fontSize: 20, paddingHorizontal: GUTTER }]}>Customer Reviews</Text>;
  if (status === 'loading') return <View style={styles.wrap}>{heading}<Skeleton style={{ height: 150, marginHorizontal: GUTTER, marginTop: 14 }} /></View>;
  if (status === 'error' && !page) return <View style={styles.wrap}>{heading}<EmptyState icon={WarningCircle} title="Couldn’t load reviews" message="Check your connection and try again." actionLabel="Retry" onAction={() => setAttempt((a) => a + 1)} /></View>;
  const total = page?.total ?? 0;
  const noneAtAll = total === 0 && filter === 'all';
  if (noneAtAll) return <View style={styles.wrap}>{heading}<EmptyState icon={ChatCircleText} title="No reviews yet" message="Be the first to share how this fits and feels." /></View>;

  const dist = page?.distribution;
  const items = page?.items ?? [];
  return (
    <View style={styles.wrap}>
      {heading}
      <View style={styles.summary}>
        <View style={{ alignItems: 'center', width: 96 }}>
          <Text style={{ color: colors.textPrimary, fontSize: 40, fontWeight: '800' }}>{(page?.average ?? 0).toFixed(1)}</Text>
          <Stars value={page?.average ?? 0} size={14} />
          <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 4 }}>{total.toLocaleString('en-IN')} {total === 1 ? 'review' : 'reviews'}</Text>
        </View>
        {dist ? (
          <View style={{ flex: 1, gap: 6 }}>
            {[5, 4, 3, 2, 1].map((s) => {
              const n = dist[s - 1];
              const sum = dist.reduce((a, b) => a + b, 0) || 1;
              return (
                <View key={s} style={styles.bar}>
                  <Text style={{ width: 22, color: colors.textSecondary, fontSize: 12 }}>{s}★</Text>
                  <View style={[styles.track, { backgroundColor: colors.surfaceMuted }]}><View style={{ width: `${(n / sum) * 100}%`, height: '100%', borderRadius: 4, backgroundColor: brand.orange }} /></View>
                  <Text style={{ width: 30, textAlign: 'right', color: colors.textMuted, fontSize: 12 }}>{n}</Text>
                </View>
              );
            })}
          </View>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SORTS.map((s) => <Chip key={s.id} label={s.label} on={sort === s.id} onPress={() => setSort(s.id)} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => <Chip key={String(f.id)} label={f.label} on={filter === f.id} outline onPress={() => setFilter(f.id)} />)}
      </ScrollView>

      {items.length === 0 ? <Text style={{ color: colors.textSecondary, paddingHorizontal: GUTTER, paddingVertical: 20 }}>No reviews match this filter.</Text> : null}
      {items.slice(0, shown).map((r) => {
        const v = votes[r.id];
        return (
          <View key={r.id} style={[styles.review, { borderBottomColor: colors.border }]}>
            <View style={styles.rhead}>
              <Stars value={r.rating} />
              {r.date ? <Text style={{ color: colors.textMuted, fontSize: 12 }}>{new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text> : null}
            </View>
            {r.title ? <Text style={{ color: colors.textPrimary, fontWeight: '800', marginTop: 6 }}>{r.title}</Text> : null}
            <Text style={{ color: colors.textSecondary, lineHeight: 21, marginTop: 4 }}>{r.text}</Text>
            {r.images?.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }} contentContainerStyle={{ gap: 8 }}>
                {r.images.map((u, i) => <Image key={i} source={{ uri: u }} style={[styles.thumb, { backgroundColor: colors.surfaceMuted }]} accessibilityLabel="Customer photo" />)}
              </ScrollView>
            ) : null}
            {r.videoUrls?.length ? (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                {r.videoUrls.map((u, i) => (
                  <Pressable key={i} onPress={() => Linking.openURL(u).catch(() => {})} accessibilityRole="button" style={[styles.videoTag, { backgroundColor: colors.surfaceMuted }]}>
                    <Play size={14} weight="fill" color={colors.accent} /><Text style={{ color: colors.textPrimary, fontSize: 12.5, fontWeight: '700' }}>Watch video</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <View style={styles.rfoot}>
              <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>{r.author}</Text>
              {r.verifiedPurchase ? <View style={styles.tag}><SealCheck size={14} weight="fill" color={brand.orange} /><Text style={{ color: colors.textSecondary, fontSize: 12 }}>Verified purchase</Text></View> : null}
              {r.fit ? <Text style={{ color: colors.textSecondary, fontSize: 12 }}>· {FIT_LABEL[r.fit]}</Text> : null}
            </View>
            {page?.supportsVoting && r.helpfulCount !== undefined ? (
              <Pressable onPress={() => vote(r)} accessibilityRole="button" accessibilityState={{ selected: !!v?.voted }} style={[styles.helpful, { borderColor: v?.voted ? brand.orange : colors.border }]}>
                <ThumbsUp size={15} weight={v?.voted ? 'fill' : 'regular'} color={v?.voted ? brand.orange : colors.textSecondary} />
                <Text style={{ color: v?.voted ? brand.orange : colors.textSecondary, fontSize: 12.5, fontWeight: '700' }}>Helpful ({v?.count ?? r.helpfulCount})</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}
      {items.length > shown ? (
        <Pressable onPress={() => setShown((n) => n + PAGE)} accessibilityRole="button" style={{ alignSelf: 'center', paddingVertical: 14 }}><Text style={{ color: colors.accent, fontWeight: '800' }}>Show more reviews</Text></Pressable>
      ) : null}
    </View>
  );
});

function Chip({ label, on, onPress, outline }: { label: string; on: boolean; onPress: () => void; outline?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} style={[styles.chip, { backgroundColor: on ? (outline ? brand.orange + '1F' : colors.accent) : colors.surfaceMuted, borderColor: on ? (outline ? brand.orange : colors.accent) : 'transparent' }]}>
      <Text style={{ color: on ? (outline ? brand.orange : colors.onAccent) : colors.textSecondary, fontSize: 12.5, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  wrap: { marginTop: 30 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: GUTTER, marginTop: 16 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { flex: 1, height: 7, borderRadius: 4, overflow: 'hidden' },
  chips: { paddingHorizontal: GUTTER, gap: 8, marginTop: 14 },
  chip: { paddingHorizontal: 13, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  review: { marginHorizontal: GUTTER, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth * 2 },
  rhead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  thumb: { width: 76, height: 76, borderRadius: 12 },
  videoTag: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 12, height: 32, borderRadius: 16 },
  rfoot: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  helpful: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingHorizontal: 12, height: 32, borderRadius: 16, borderWidth: 1.5 },
});
