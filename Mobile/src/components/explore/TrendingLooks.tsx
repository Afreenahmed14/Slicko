import { router } from 'expo-router';
import { FilmReel, Flame, Play } from 'phosphor-react-native';
import { memo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useRemote } from '../../hooks/useRemote';
import { getReels } from '../../services/explore';
import { GUTTER } from '../../theme/spacing';
import type { Reel } from '../../types/explore';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from '../home/ArtImage';
import { RemoteSection } from '../home/RemoteSection';
import { SectionHeader } from '../home/SectionHeader';

export const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K` : String(n));
export const mmss = (s?: number) => (s == null ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);

export const ReelCard = memo(function ReelCard({ reel, width = 136 }: { reel: Reel; width?: number }) {
  return (
    <PressableScale onPress={() => router.push({ pathname: '/reel/[id]', params: { id: reel.id } })} accessibilityRole="button" accessibilityLabel={`Play ${reel.title}, ${compact(reel.views)} views`} style={{ width, height: width * 1.5, borderRadius: 20, overflow: 'hidden' }}>
      <ArtImage image={reel} icon={FilmReel} iconSize={30} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['rgba(8,15,43,0.1)', 'transparent', 'rgba(8,15,43,0.8)']} style={StyleSheet.absoluteFill} />
      <View style={styles.play}><Play size={20} weight="fill" color="#fff" /></View>
      {reel.durationSec != null ? <Text style={styles.dur}>{mmss(reel.durationSec)}</Text> : null}
      <Text numberOfLines={2} style={styles.title}>{reel.title}</Text>
      <View style={styles.views}><Play size={11} weight="fill" color="#fff" /><Text style={styles.viewsText}>{compact(reel.views)}</Text></View>
    </PressableScale>
  );
});

export function TrendingLooks() {
  const state = useRemote(getReels);
  return (
    <View>
      <SectionHeader title="Trending Looks" icon={Flame} onViewAll={() => router.push('/discover/shop-the-reel')} actionLabel="See All" />
      <RemoteSection state={state} skeletonHeight={204} empty={{ icon: FilmReel, title: 'No videos yet' }}>
        {(reels) => (
          <FlatList data={reels} horizontal keyExtractor={(r) => r.id} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: GUTTER }} ItemSeparatorComponent={() => <View style={{ width: 10 }} />} renderItem={({ item }) => <ReelCard reel={item} />} />
        )}
      </RemoteSection>
    </View>
  );
}

const styles = StyleSheet.create({
  play: { position: 'absolute', top: '36%', alignSelf: 'center', width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(8,15,43,0.45)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
  dur: { position: 'absolute', top: 8, right: 8, color: '#fff', fontSize: 11, fontWeight: '700', backgroundColor: 'rgba(8,15,43,0.55)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  title: { position: 'absolute', left: 10, right: 10, bottom: 26, color: '#fff', fontSize: 12.5, fontWeight: '700' },
  views: { position: 'absolute', left: 10, bottom: 9, flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewsText: { color: '#fff', fontSize: 11.5, fontWeight: '600' },
});
