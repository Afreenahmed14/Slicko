import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  BookmarkSimple,
  Clock,
  FilmReel,
  Lightning,
  MagnifyingGlass,
  MagicWand,
  Play,
  SquaresFour,
} from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { PressableScale } from '../components/common/PressableScale';
import { compact } from '../components/explore/TrendingLooks';
import { useGlobalHeaderMetrics } from '../components/header/GlobalHeader';
import { ArtImage } from '../components/home/ArtImage';
import { RemoteSection } from '../components/home/RemoteSection';
import { useRemote } from '../hooks/useRemote';
import { useTabBarMetrics } from '../hooks/useTabBarMetrics';
import { getReels } from '../services/explore';
import { toggleMoodboard, useMoodboard } from '../store/moodboard';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';
import type { Reel } from '../types/explore';
import { brand } from '../theme/colors';

const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

const FILTERS = [
  'For You',
  'Trending',
  'Streetwear',
  'Festive',
  'Everyday',
  'Workwear',
] as const;

type Filter = typeof FILTERS[number];

type Shortcut = {
  label: string;
  caption: string;
  icon: Icon;
  href:
    | '/discover/style-match'
    | '/discover/battles'
    | '/discover/moodboard';
};

const SHORTCUTS: Shortcut[] = [
  {
    label: 'Style Match',
    caption: 'Find your aesthetic',
    icon: MagicWand,
    href: '/discover/style-match',
  },
  {
    label: 'Battles',
    caption: 'Pick the winning look',
    icon: Lightning,
    href: '/discover/battles',
  },
  {
    label: 'Moodboard',
    caption: 'Your saved inspiration',
    icon: SquaresFour,
    href: '/discover/moodboard',
  },
];

function duration(seconds?: number) {
  if (!seconds || seconds <= 0) return null;

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

const ReelTile = ({ reel, w }: { reel: Reel; w: number }) => {
  const { colors } = useTheme();

  const saved = useMoodboard().some(
    (item) => item.id === `reel-${reel.id}`,
  );

  const videoDuration = duration(reel.durationSec);

  return (
    <View style={{ width: w }}>
      <PressableScale
        onPress={() =>
          router.push({
            pathname: '/reel/[id]',
            params: { id: reel.id },
          })
        }
        accessibilityRole="button"
        accessibilityLabel={`${reel.title}, ${compact(reel.views)} views, complete outfit with ${reel.products.length} pieces`}
      >
        <ArtImage
          image={reel}
          icon={FilmReel}
          label={reel.title}
          style={{
            width: w,
            height: Math.round(w * 1.43),
            borderRadius: 20,
          }}
        />

        <LinearGradient
          colors={['transparent', 'rgba(8,15,43,0.88)']}
          style={[
            styles.shade,
            { height: Math.round(w * 0.72) },
          ]}
          pointerEvents="none"
        />

        <View style={styles.play}>
          <Play size={14} weight="fill" color="#fff" />
        </View>

        {videoDuration ? (
          <View style={styles.duration}>
            <Clock size={10} color="#fff" />
            <Text style={styles.durationText}>
              {videoDuration}
            </Text>
          </View>
        ) : null}

        <View style={styles.meta} pointerEvents="none">
          <Text numberOfLines={2} style={styles.tileTitle}>
            {reel.title}
          </Text>

          <Text style={styles.sub}>
            {compact(reel.views)} views · Complete look · {reel.products.length} pieces
          </Text>
        </View>
      </PressableScale>

      <Pressable
        onPress={() =>
          toggleMoodboard({
            id: `reel-${reel.id}`,
            title: reel.title,
            imageUrl: reel.imageUrl,
            imageKey: reel.imageKey,
            kind: 'reel',
            sourceId: reel.id,
          })
        }
        accessibilityRole="button"
        accessibilityLabel={
          saved
            ? `Remove ${reel.title} from moodboard`
            : `Save ${reel.title} to moodboard`
        }
        accessibilityState={{ selected: saved }}
        hitSlop={8}
        style={[
          styles.bookmark,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <BookmarkSimple
          size={16}
          weight={saved ? 'fill' : 'regular'}
          color={saved ? colors.accent : colors.textPrimary}
        />
      </Pressable>
    </View>
  );
};

export default function VibesScreen() {
  const { colors, typography } = useTheme();
  const { width } = useWindowDimensions();

  const { contentTop } = useGlobalHeaderMetrics();
  const { screenBottomInset } = useTabBarMetrics();

  const state = useRemote(getReels);

  const [filter, setFilter] = useState<Filter>('For You');
  const [refreshing, setRefreshing] = useState(false);

  const refreshFeed = useCallback(() => {
    setRefreshing(true);
    state.retry();

    setTimeout(() => {
      setRefreshing(false);
    }, 900);
  }, [state.retry]);

  const w = Math.floor((width - GUTTER * 2 - 12) / 2);

  const featured = state.data?.[0];

  const visibleReels = useMemo(() => {
    const reels = (state.data ?? []).filter(
      (reel) => reel.id !== featured?.id,
    );

    if (filter === 'For You') return reels;

    if (filter === 'Trending') {
      return [...reels].sort((a, b) => b.views - a.views);
    }

    return reels.filter((reel) => reel.category === filter);
  }, [state.data, filter, featured?.id]);

  const renderReel = useCallback(
    ({ item }: { item: Reel }) => (
      <ReelTile reel={item} w={w} />
    ),
    [w],
  );

  const ListHeader = (
    <>
      <View style={{ paddingHorizontal: GUTTER }}>
        <View style={styles.headingRow}>
          <View style={{ flex: 1 }}>
            <Text
              accessibilityRole="header"
              style={[
                styles.h1,
                {
                  color: colors.textPrimary,
                  fontFamily: serif,
                },
              ]}
            >
              Vibes
            </Text>

            <Text
              style={[
                typography.body,
                {
                  color: colors.textSecondary,
                  marginTop: 2,
                },
              ]}
            >
              Discover a look. Find your feeling.
            </Text>
          </View>

          <PressableScale
            onPress={() =>
              router.push({
                pathname: '/search',
                params: { title: 'Search Vibes' },
              })
            }
            accessibilityRole="button"
            accessibilityLabel="Search styles and products"
            style={[
              styles.search,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <MagnifyingGlass
              size={20}
              color={colors.textPrimary}
            />
          </PressableScale>
        </View>

        {featured ? (
          <PressableScale
            onPress={() =>
              router.push({
                pathname: '/reel/[id]',
                params: { id: featured.id },
              })
            }
            accessibilityRole="button"
            accessibilityLabel={`Featured: ${featured.title}`}
            style={styles.heroWrap}
          >
            <ArtImage
              image={featured}
              icon={FilmReel}
              label={featured.title}
              style={styles.heroImage}
            />

            <LinearGradient
              colors={[
                'rgba(8,15,43,0.02)',
                'rgba(8,15,43,0.86)',
              ]}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.heroTop}>
              <Text style={styles.heroEyebrow}>
                THE SLICKO EDIT
              </Text>

              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>
                  FEATURED VIBE
                </Text>
              </View>
            </View>

            <View style={styles.heroBottom}>
              <Text style={styles.heroKicker}>
                STYLE IN MOTION
              </Text>

              <Text
                numberOfLines={2}
                style={styles.heroTitle}
              >
                {featured.title}
              </Text>

              <View style={styles.heroCta}>
                <Play
                  size={13}
                  weight="fill"
                  color={brand.navy}
                />

                <Text style={styles.heroCtaText}>
                  Watch & shop
                </Text>
              </View>
            </View>
          </PressableScale>
        ) : null}

        <View style={styles.shortcutRow}>
          {SHORTCUTS.map((item) => (
            <PressableScale
              key={item.label}
              onPress={() => router.push(item.href)}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={[
                styles.shortcut,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <LinearGradient
                colors={[brand.gradientPink, brand.orange]}
                style={styles.shortcutIcon}
              >
                <item.icon
                  size={17}
                  weight="fill"
                  color="#fff"
                />
              </LinearGradient>

              <Text
                numberOfLines={1}
                style={[
                  styles.shortcutTitle,
                  { color: colors.textPrimary },
                ]}
              >
                {item.label}
              </Text>

              <Text
                numberOfLines={1}
                style={[
                  styles.shortcutCaption,
                  { color: colors.textMuted },
                ]}
              >
                {item.caption}
              </Text>
            </PressableScale>
          ))}
        </View>
      </View>

      <View style={{ marginTop: 24 }}>
        <View style={styles.sectionHeading}>
          <View>
            <Text
              style={[
                styles.sectionEyebrow,
                { color: colors.accent },
              ]}
            >
              CURATED FOR YOUR FEED
            </Text>

            <Text
              style={[
                styles.sectionTitle,
                {
                  color: colors.textPrimary,
                  fontFamily: serif,
                },
              ]}
            >
              Explore the mood
            </Text>
          </View>

          <Text
            style={[
              typography.caption,
              { color: colors.textMuted },
            ]}
          >
            STYLE / INSPIRE
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: GUTTER,
            gap: 8,
            paddingTop: 14,
            paddingBottom: 3,
          }}
        >
          {FILTERS.map((item) => {
            const selected = filter === item;

            return (
              <PressableScale
                key={item}
                onPress={() => setFilter(item)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[
                  styles.filter,
                  {
                    backgroundColor: selected
                      ? colors.textPrimary
                      : colors.card,
                    borderColor: selected
                      ? colors.textPrimary
                      : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: selected
                      ? colors.background
                      : colors.textPrimary,
                    fontWeight: '700',
                    fontSize: 12,
                  }}
                >
                  {item}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>

      <View
        style={{
          paddingHorizontal: GUTTER,
          marginTop: 20,
        }}
      >
        <View style={styles.feedHeading}>
          <View>
            <Text
              style={[
                styles.sectionEyebrow,
                { color: colors.accent },
              ]}
            >
              FRESH IN YOUR FEED
            </Text>

            <Text
              style={[
                styles.sectionTitle,
                {
                  color: colors.textPrimary,
                  fontFamily: serif,
                },
              ]}
            >
              {filter === 'For You' ? 'Trending reels' : filter}
            </Text>
          </View>

          <Text
            style={[
              typography.caption,
              { color: colors.textMuted },
            ]}
          >
            {visibleReels.length} LOOKS
          </Text>
        </View>
      </View>
    </>
  );

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={[colors.canvasTop, colors.canvasBottom]}
        style={StyleSheet.absoluteFill}
      />

      <FlatList
        key="vibes-two-column-feed"
        data={visibleReels}
        renderItem={renderReel}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: GUTTER }}>
            <RemoteSection
              state={state}
              skeletonHeight={320}
              empty={{
                icon: FilmReel,
                title: 'Nothing in this edit yet',
                message: 'Try another category to discover more looks.',
              }}
            >
              {() => (
                <View
                  style={[
                    styles.emptyFilter,
                    { borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={{
                      color: colors.textSecondary,
                      textAlign: 'center',
                    }}
                  >
                    No reels in this category yet. Try another edit.
                  </Text>
                </View>
              )}
            </RemoteSection>
          </View>
        }
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingBottom: screenBottomInset + 18,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshFeed}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews={Platform.OS === 'android'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  h1: {
    fontSize: 38,
    lineHeight: 44,
    fontWeight: '700',
    letterSpacing: -0.8,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  search: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroWrap: {
    height: 276,
    borderRadius: 24,
    overflow: 'hidden',
    marginTop: 22,
    backgroundColor: brand.navy,
  },

  heroImage: {
    ...StyleSheet.absoluteFill,
  },

  heroTop: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  heroEyebrow: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },

  heroPill: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderColor: 'rgba(255,255,255,0.4)',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  heroPillText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },

  heroBottom: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 18,
    alignItems: 'flex-start',
  },

  heroKicker: {
    color: '#FFD1E5',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },

  heroTitle: {
    color: '#fff',
    fontSize: 26,
    lineHeight: 31,
    fontWeight: '800',
    marginTop: 5,
    maxWidth: '88%',
  },

  heroCta: {
    marginTop: 12,
    height: 34,
    borderRadius: 18,
    backgroundColor: '#fff',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  heroCtaText: {
    color: brand.navy,
    fontSize: 11,
    fontWeight: '800',
  },

  shortcutRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 14,
  },

  shortcut: {
    flex: 1,
    minWidth: 0,
    borderRadius: 17,
    borderWidth: 1,
    padding: 10,
    minHeight: 104,
  },

  shortcutIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  shortcutTitle: {
    fontSize: 11.5,
    fontWeight: '800',
  },

  shortcutCaption: {
    fontSize: 9,
    marginTop: 3,
  },

  sectionHeading: {
    paddingHorizontal: GUTTER,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },

  sectionEyebrow: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.8,
  },

  sectionTitle: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    marginTop: 3,
  },

  filter: {
    height: 35,
    paddingHorizontal: 15,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
  },

  feedHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
  },

  gridRow: {
    paddingHorizontal: GUTTER,
    gap: 12,
    marginBottom: 12,
  },

  shade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  play: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: 'rgba(8,15,43,0.62)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  duration: {
    position: 'absolute',
    top: 11,
    left: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(8,15,43,0.62)',
    paddingHorizontal: 7,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  durationText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },

  meta: {
    position: 'absolute',
    left: 12,
    right: 48,
    bottom: 12,
  },

  tileTitle: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
    lineHeight: 18,
  },

  sub: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11,
    marginTop: 3,
  },

  bookmark: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyFilter: {
    minHeight: 90,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
});
