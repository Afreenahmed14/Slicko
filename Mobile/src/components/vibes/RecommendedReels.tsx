import { router } from 'expo-router';
import { FilmReel, Play } from 'phosphor-react-native';
import { memo } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { PressableScale } from '../common/PressableScale';
import { Skeleton } from '../common/Skeleton';
import { compact } from '../explore/TrendingLooks';
import { ArtImage } from '../home/ArtImage';
import { GLASS, SectionHeading } from './vibesUi';
import { useRemote } from '../../hooks/useRemote';
import { getRecommendedReels } from '../../services/vibes';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';

const GAP = 12;
const mmss = (s?: number) => (s && s > 0 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : null);

/** Tile geometry: ~2.4 portrait tiles visible so the rail visibly continues off-screen. */
function useTile() {
  const { width } = useWindowDimensions();
  const w = Math.round(Math.min(width, 560) * 0.42);
  return { w, h: Math.round(w * 1.55) };
}

/**
 * "COMPLETE YOUR STYLE – RECOMMENDED REELS". Uses the backend's recommendations only; if the endpoint
 * is unavailable or returns nothing the whole section is hidden (no unrelated filler).
 */
export const RecommendedReels = memo(function RecommendedReels({ reelId }: { reelId: string }) {
  const state = useRemote(() => getRecommendedReels(reelId));
  const { w, h } = useTile();
  if (state.status === 'loading' && !state.data) {
    return (
      <View style={{ gap: 14 }}>
        <View style={{ paddingHorizontal: GUTTER, gap: 8 }}><Skeleton style={{ height: 12, width: 110, borderRadius: 6 }} /><Skeleton style={{ height: 24, width: 190, borderRadius: 8 }} /></View>
        <View style={{ flexDirection: 'row', gap: GAP, paddingHorizontal: GUTTER }}>{[0, 1].map((i) => <Skeleton key={i} style={{ width: w, height: h, borderRadius: 20 }} />)}</View>
      </View>
    );
  }
  const reels = state.data ?? [];
  if (!reels.length) return null;
  return (
    <View style={{ gap: 14 }}>
      <View style={{ paddingHorizontal: GUTTER }}><SectionHeading eyebrow="COMPLETE YOUR STYLE" title="Recommended reels" /></View>
      <FlatList
        data={reels} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(r) => r.id}
        snapToInterval={w + GAP} decelerationRate="fast" snapToAlignment="start"
        contentContainerStyle={{ paddingHorizontal: GUTTER, gap: GAP }}
        initialNumToRender={3} windowSize={5}
        renderItem={({ item }) => {
          const dur = mmss(item.durationSec);
          const n = item.products.length;
          return (
            <PressableScale onPress={() => router.push({ pathname: '/reel/[id]', params: { id: item.id } })} accessibilityRole="button" accessibilityLabel={`Watch ${item.title}, ${n} pieces`} scaleTo={0.97} style={[styles.tile, { width: w, height: h }]}>
              <ArtImage image={item} icon={FilmReel} label={item.title} style={StyleSheet.absoluteFill} />
              <LinearGradient colors={['rgba(8,15,43,0.30)', 'transparent']} style={styles.topShade} pointerEvents="none" />
              <LinearGradient colors={['transparent', 'rgba(8,15,43,0.92)']} style={styles.shade} pointerEvents="none" />
              {dur ? <View style={[styles.chip, { left: 10 }]}><Text style={styles.chipText}>{dur}</Text></View> : null}
              <View style={styles.play}><Play size={12} weight="fill" color="#fff" /></View>
              <View style={styles.meta} pointerEvents="none">
                {item.creator ? <Text numberOfLines={1} style={styles.by}>{item.creator.name}</Text> : null}
                <Text numberOfLines={2} style={styles.tileTitle}>{item.title}</Text>
                <View style={styles.subRow}>
                  <Text style={styles.sub}>{compact(item.views)} views</Text>
                  {n > 0 ? <LinearGradient colors={[brand.gradientPink, brand.orange]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.pieces}><Text style={styles.piecesText}>{n} PIECE{n === 1 ? '' : 'S'}</Text></LinearGradient> : null}
                </View>
              </View>
            </PressableScale>
          );
        }}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  tile: { borderRadius: 20, overflow: 'hidden', backgroundColor: brand.navy },
  topShade: { position: 'absolute', top: 0, left: 0, right: 0, height: 64 },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '58%' },
  chip: { position: 'absolute', top: 10, height: 24, borderRadius: 12, paddingHorizontal: 9, backgroundColor: GLASS.bg, justifyContent: 'center' },
  chipText: { color: '#fff', fontSize: 10.5, fontWeight: '700' },
  play: { position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: GLASS.bg, alignItems: 'center', justifyContent: 'center' },
  meta: { position: 'absolute', left: 12, right: 12, bottom: 12, gap: 3 },
  by: { color: 'rgba(255,255,255,0.78)', fontSize: 10.5, fontWeight: '600', letterSpacing: 0.3 },
  tileTitle: { color: '#fff', fontWeight: '700', fontSize: 14, lineHeight: 18 },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  sub: { color: 'rgba(255,255,255,0.8)', fontSize: 10.5, fontWeight: '600' },
  pieces: { height: 18, borderRadius: 9, paddingHorizontal: 7, justifyContent: 'center' },
  piecesText: { color: '#fff', fontSize: 8.5, fontWeight: '800', letterSpacing: 0.7 },
});
