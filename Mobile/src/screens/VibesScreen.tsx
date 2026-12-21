import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { FilmReel, Lightning, MagicWand, Play, SquaresFour } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { PressableScale } from '../components/common/PressableScale';
import { compact } from '../components/explore/TrendingLooks';
import { useGlobalHeaderMetrics } from '../components/header/GlobalHeader';
import { ArtImage } from '../components/home/ArtImage';
import { RemoteSection } from '../components/home/RemoteSection';
import { useRemote } from '../hooks/useRemote';
import { useTabBarMetrics } from '../hooks/useTabBarMetrics';
import { getReels } from '../services/explore';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';
import type { Reel } from '../types/explore';
import { brand } from '../theme/colors';

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

type Chip = { label: string; icon: Icon; href: '/discover/style-match' | '/discover/battles' | '/discover/moodboard' };
const CHIPS: Chip[] = [
  { label: 'Style Match', icon: MagicWand, href: '/discover/style-match' },
  { label: 'Battles', icon: Lightning, href: '/discover/battles' },
  { label: 'Moodboard', icon: SquaresFour, href: '/discover/moodboard' },
];

function ReelTile({ reel, w }: { reel: Reel; w: number }) {
  return (
    <PressableScale
      onPress={() => router.push({ pathname: '/reel/[id]', params: { id: reel.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${reel.title}, ${compact(reel.views)} views, ${reel.products.length} products tagged`}
      style={{ width: w }}
    >
      <ArtImage image={reel} icon={FilmReel} label={reel.title} style={{ width: w, height: Math.round(w * 1.4), borderRadius: 20 }} />
      <LinearGradient colors={['transparent', 'rgba(8,15,43,0.82)']} style={[styles.shade, { height: Math.round(w * 0.62) }]} pointerEvents="none" />
      <View style={styles.play} pointerEvents="none"><Play size={14} weight="fill" color="#fff" /></View>
      <View style={styles.meta} pointerEvents="none">
        <Text numberOfLines={2} style={styles.title}>{reel.title}</Text>
        <Text style={styles.sub}>{compact(reel.views)} views · {reel.products.length} tagged</Text>
      </View>
    </PressableScale>
  );
}

/** Vibes: the style-video feed. Uses the existing reels service and opens the existing shoppable Reel screen. */
export default function VibesScreen() {
  const { colors, typography } = useTheme();
  const { width } = useWindowDimensions();
  const { contentTop } = useGlobalHeaderMetrics();
  const { screenBottomInset } = useTabBarMetrics();
  const state = useRemote(getReels);
  const w = Math.floor((width - GUTTER * 2 - 12) / 2);

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: contentTop, paddingBottom: screenBottomInset }}>
        <View style={{ paddingHorizontal: GUTTER }}>
          <Text accessibilityRole="header" style={[styles.h1, { color: colors.textPrimary, fontFamily: serif }]}>Vibes</Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]}>Watch the looks, shop the moment</Text>
          <View style={styles.chips}>
            {CHIPS.map((c) => (
              <PressableScale key={c.label} onPress={() => router.push(c.href)} accessibilityRole="button" accessibilityLabel={c.label} style={[styles.chip, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <c.icon size={16} weight="fill" color={brand.gradientPink} />
                <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>{c.label}</Text>
              </PressableScale>
            ))}
          </View>
        </View>
        <View style={{ paddingHorizontal: GUTTER, marginTop: 18 }}>
          <RemoteSection state={state} skeletonHeight={320} empty={{ icon: FilmReel, title: 'No vibes yet', message: 'New style videos will appear here.' }}>
            {(reels) => (
              <View style={styles.grid}>
                {reels.map((r) => <ReelTile key={r.id} reel={r} w={w} />)}
              </View>
            )}
          </RemoteSection>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 36, lineHeight: 42, fontWeight: '700', letterSpacing: -0.5 },
  chips: { flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth * 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  play: { position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(8,15,43,0.55)', alignItems: 'center', justifyContent: 'center' },
  meta: { position: 'absolute', left: 12, right: 12, bottom: 12 },
  title: { color: '#fff', fontWeight: '800', fontSize: 14, lineHeight: 18 },
  sub: { color: 'rgba(255,255,255,0.8)', fontSize: 11.5, marginTop: 3 },
});
