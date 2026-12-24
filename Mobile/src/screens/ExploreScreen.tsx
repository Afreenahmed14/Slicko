import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useCallback, useRef, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';

import { BudgetFashion } from '../components/explore/BudgetFashion';
import { CompleteTheFit } from '../components/explore/CompleteTheFit';
import { CreatorPicks } from '../components/explore/CreatorPicks';
import { ExploreCategories, ShortcutId } from '../components/explore/ExploreCategories';
import { ExploreHeader } from '../components/explore/ExploreHeader';
import { ExploreHeroBanner } from '../components/explore/ExploreHeroBanner';
import { ExploreOpeningAnimation } from '../components/explore/ExploreOpeningAnimation';
import { ExploreSearchBar } from '../components/explore/ExploreSearchBar';
import { InteractiveFeatures } from '../components/explore/InteractiveFeatures';
import { Reveal } from '../components/explore/Reveal';
import { AestheticZone, CelebrityStyle, OccasionEdit } from '../components/explore/TileSections';
import { TrendingLooks } from '../components/explore/TrendingLooks';
import { RefreshContext } from '../hooks/useRemote';
import { RevealContext, useExploreEntrance } from '../hooks/useExploreEntrance';
import { useTabBarMetrics } from '../hooks/useTabBarMetrics';
import { useTheme } from '../theme/theme';

/** Which section each discovery shortcut scrolls to. */
const TARGET: Record<ShortcutId, string> = { 'for-you': 'hero', outfits: 'fit', reels: 'reels', lookbooks: 'aesthetic', trends: 'occasion', creators: 'creators' };

export default function ExploreScreen() {
  const { colors } = useTheme();
  const { screenBottomInset } = useTabBarMetrics();
  const { t, reveal, running, skip } = useExploreEntrance();
  const [active, setActive] = useState<ShortcutId>('for-you');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const ys = useRef<Record<string, number>>({});

  const Anchor = useCallback(
    ({ id, index, children }: { id: string; index: number; children: ReactNode }) => (
      <View onLayout={(e) => (ys.current[id] = e.nativeEvent.layout.y)} style={styles.block}>
        <Reveal index={index}>{children}</Reveal>
      </View>
    ),
    [],
  );

  const select = (id: ShortcutId) => {
    setActive(id);
    const y = ys.current[TARGET[id]];
    scroll.current?.scrollTo({ y: id === 'for-you' ? 0 : Math.max(0, (y ?? 0) - 8), animated: true });
  };
  const onRefresh = () => {
    setRefreshing(true);
    setRefreshKey((k) => k + 1);
    setTimeout(() => setRefreshing(false), 900);
  };

  return (
    <RevealContext.Provider value={reveal}>
      <RefreshContext.Provider value={refreshKey}>
        <View style={styles.root}>
          <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
          <ScrollView
            ref={scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: screenBottomInset }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.accent]} tintColor={colors.accent} />}
            scrollEnabled={!running}
          >
            <Reveal index={0}><ExploreHeader /></Reveal>
            <View style={styles.search}><Reveal index={1}><ExploreSearchBar /></Reveal></View>
            <View style={styles.block}><Reveal index={2}><ExploreCategories active={active} onSelect={select} /></Reveal></View>
            <Anchor id="hero" index={3}><ExploreHeroBanner /></Anchor>
            <Anchor id="reels" index={4}><TrendingLooks /></Anchor>
            <Anchor id="occasion" index={5}><OccasionEdit /></Anchor>
            <Anchor id="aesthetic" index={6}><AestheticZone /></Anchor>
            <Anchor id="features" index={7}><InteractiveFeatures /></Anchor>
            <Anchor id="celebrity" index={8}><CelebrityStyle /></Anchor>
            <Anchor id="creators" index={9}><CreatorPicks /></Anchor>
            <Anchor id="fit" index={10}><CompleteTheFit /></Anchor>
            <Anchor id="budget" index={11}><BudgetFashion /></Anchor>
          </ScrollView>
          {running ? <ExploreOpeningAnimation t={t} onSkip={skip} /> : null}
        </View>
      </RefreshContext.Provider>
    </RevealContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  search: { marginTop: 16 },
  block: { marginTop: 22 },
});
