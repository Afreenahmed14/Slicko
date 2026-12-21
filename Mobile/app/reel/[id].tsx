import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { VideoView, useVideoPlayer } from 'expo-video';
import { FilmReel, Play, X } from 'phosphor-react-native';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '../../src/components/common/EmptyState';
import { PressableScale } from '../../src/components/common/PressableScale';
import { compact } from '../../src/components/explore/TrendingLooks';
import { ArtImage } from '../../src/components/home/ArtImage';
import { ProductCard } from '../../src/components/home/ProductCard';
import { RemoteSection } from '../../src/components/home/RemoteSection';
import { useRemote } from '../../src/hooks/useRemote';
import { getReel } from '../../src/services/explore';
import { brand } from '../../src/theme/colors';

function Player({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (p) => {
    p.loop = true;
    p.play();
  });
  return <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls />;
}

/** Fashion video experience: full-bleed video (when the backend provides one) + shoppable product tags. */
export default function ReelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const state = useRemote(() => getReel(String(id)).then((r) => r ?? Promise.reject(new Error('missing'))));
  return (
    <View style={{ flex: 1, backgroundColor: brand.navy }}>
      <RemoteSection state={state} skeletonHeight={400}>
        {(reel) => (
          <View style={{ flex: 1 }}>
            {reel.videoUrl ? <Player uri={reel.videoUrl} /> : <ArtImage image={reel} icon={FilmReel} iconSize={64} style={StyleSheet.absoluteFill} />}
            <LinearGradient colors={['rgba(8,15,43,0.55)', 'transparent', 'rgba(8,15,43,0.92)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} pointerEvents="none" />
            {!reel.videoUrl ? (
              <View style={styles.na} pointerEvents="none"><Play size={18} weight="fill" color="#fff" /><Text style={styles.naText}>Video isn’t available yet</Text></View>
            ) : null}
            <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
              <Text style={styles.views}>{compact(reel.views)} views</Text>
              <Text style={styles.title} accessibilityRole="header">{reel.title}</Text>
              <Text style={styles.shop}>Shop the Reel</Text>
              <FlatList data={reel.products} horizontal keyExtractor={(p) => p.id} showsHorizontalScrollIndicator={false} ItemSeparatorComponent={() => <View style={{ width: 10 }} />} ListEmptyComponent={<EmptyState icon={FilmReel} title="No tagged products" />} renderItem={({ item }) => <ProductCard product={item} width={118} />} />
            </View>
          </View>
        )}
      </RemoteSection>
      <PressableScale onPress={() => (router.canGoBack() ? router.back() : router.replace('/explore'))} accessibilityRole="button" accessibilityLabel="Close video" style={[styles.close, { top: insets.top + 8 }]}>
        <X size={20} weight="bold" color="#fff" />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  close: { position: 'absolute', left: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(8,15,43,0.55)', alignItems: 'center', justifyContent: 'center' },
  na: { position: 'absolute', top: '40%', alignSelf: 'center', flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: 'rgba(8,15,43,0.6)', paddingHorizontal: 14, height: 36, borderRadius: 18 },
  naText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, gap: 6 },
  views: { color: 'rgba(255,255,255,0.85)', fontSize: 12.5, fontWeight: '600' },
  title: { color: '#fff', fontSize: 22, fontWeight: '800' },
  shop: { color: brand.yellow, fontSize: 12, fontWeight: '800', letterSpacing: 1.4, marginTop: 8, textTransform: 'uppercase' },
});
