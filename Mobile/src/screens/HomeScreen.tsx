import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useCallback, useState } from 'react';
import { ActivityIndicator, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { BestSellers } from '../components/home/BestSellers';
import { BrandsGrid } from '../components/home/BrandsGrid';
import { CategorySection } from '../components/home/CategorySection';
import { CompleteYourLook } from '../components/home/CompleteYourLook';
import { ExclusiveCollections } from '../components/home/ExclusiveCollections';
import { FreshDrops } from '../components/home/FreshDrops';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { InspirationMasonry } from '../components/home/InspirationMasonry';
import { NewsletterCampaign } from '../components/home/NewsletterCampaign';
import { OccasionSection } from '../components/home/OccasionSection';
import { OffersBanner } from '../components/home/OffersBanner';
import { RecentlyViewed } from '../components/home/RecentlyViewed';
import { RecommendationsGrid } from '../components/home/RecommendationsGrid';
import { ReviewsGallery } from '../components/home/ReviewsGallery';
import { RewardsDashboard } from '../components/home/RewardsDashboard';
import { StayConnected } from '../components/home/StayConnected';
import { TrendingProducts } from '../components/home/TrendingProducts';
import { useGlobalHeaderMetrics } from '../components/header/GlobalHeader';
import { RefreshContext } from '../hooks/useRemote';
import { useTabBarMetrics } from '../hooks/useTabBarMetrics';
import { useTheme } from '../theme/theme';

const Block = ({ children }: { children: ReactNode }) => <View style={styles.block}>{children}</View>;

export default function HomeScreen() {
  const { colors } = useTheme();
  const { contentTop: headerH } = useGlobalHeaderMetrics();
  const { screenBottomInset } = useTabBarMetrics();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Bumping the key makes every section refetch from its service.
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setRefreshKey((k) => k + 1);
    setTimeout(() => setRefreshing(false), 900);
  }, []);

  return (
    <View style={styles.root}>
      <LinearGradient colors={[colors.canvasTop, colors.canvasBottom]} style={StyleSheet.absoluteFill} />
      <RefreshContext.Provider value={refreshKey}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: headerH, paddingBottom: screenBottomInset }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} progressViewOffset={headerH} colors={[colors.accent]} tintColor="transparent" />}
        >
          <Block><HeroCarousel /></Block>
          <Block><CategorySection /></Block>
          <Block><TrendingProducts /></Block>
          <Block><ExclusiveCollections /></Block>
          <Block><OccasionSection /></Block>
          <Block><BestSellers /></Block>
          <Block><RecommendationsGrid /></Block>
          <Block><ReviewsGallery /></Block>
          <Block><OffersBanner /></Block>
          <Block><BrandsGrid /></Block>
          <Block><InspirationMasonry /></Block>
          <Block><FreshDrops /></Block>
          <Block><CompleteYourLook /></Block>
          <Block><RecentlyViewed /></Block>
          <Block><RewardsDashboard /></Block>
          <Block><StayConnected /></Block>
          <NewsletterCampaign />
        </ScrollView>
      </RefreshContext.Provider>

      {Platform.OS === 'ios' && refreshing ? (
        <View pointerEvents="none" style={[styles.spinner, { top: headerH + 8 }]}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  block: { marginBottom: 26 },
  spinner: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 5 },
});
