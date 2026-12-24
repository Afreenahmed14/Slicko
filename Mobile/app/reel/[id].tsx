import { useFocusEffect, router, useLocalSearchParams } from 'expo-router';
import { FilmReel, X } from 'phosphor-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, FlatList, Image, LayoutChangeEvent, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '../../src/components/common/PressableScale';
import { RemoteSection } from '../../src/components/home/RemoteSection';
import { ReelItem } from '../../src/components/vibes/ReelItem';
import { useRemote } from '../../src/hooks/useRemote';
import { getReels } from '../../src/services/explore';
import { recallReel } from '../../src/services/vibes';
import { GLASS } from '../../src/components/vibes/vibesUi';
import { brand } from '../../src/theme/colors';
import type { Reel } from '../../src/types/explore';

type Viewport = { width: number; height: number };
type ViewToken = { index?: number | null; isViewable: boolean; item?: unknown };

/**
 * At most one item can be >= 60% visible, so the reported index is unambiguous. `minimumViewTime`
 * swallows the intermediate pages of a fast fling so the active reel never flickers between indexes.
 * Module-level constant: FlatList throws if viewability props change identity after mount.
 */
const VIEWABILITY = { itemVisiblePercentThreshold: 60, minimumViewTime: 90 } as const;

/**
 * PAGE 1 — Vibes reel experience: a full-screen vertical pager that starts at the tapped reel.
 *
 * Sizing: every reel is exactly `viewport.height` tall, where the viewport is what this screen's own
 * container *measured* (not the window height), so it stays correct with status/navigation bars,
 * edge-to-edge Android, mobile-browser toolbars and split-screen. The list frame, item height,
 * snap interval and getItemLayout all share that single number, so pages can never drift.
 *
 * Playback: only the active reel mounts a decoder. It pauses (stays mounted) while the screen is
 * blurred (e.g. the Combo page) or the app is backgrounded, and resumes on return.
 */
function Pager({ reels, startId, viewport }: { reels: Reel[]; startId: string; viewport: Viewport }) {
  const { width, height } = viewport;
  const listRef = useRef<FlatList<Reel>>(null);
  const [start] = useState(() => Math.max(0, reels.findIndex((r) => r.id === startId)));
  const [activeId, setActiveId] = useState<string | undefined>(() => reels[start]?.id);
  const indexRef = useRef(start);

  const [focused, setFocused] = useState(true);
  useFocusEffect(useCallback(() => { setFocused(true); return () => setFocused(false); }, []));
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAppActive(s === 'active'));
    return () => sub.remove();
  }, []);
  const suspended = !focused || !appActive;

  // Stable identity (required by FlatList): reads only refs/setters.
  const onViewable = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const hit = viewableItems.find((v) => v.isViewable && v.index != null);
    if (!hit || hit.index == null) return;
    indexRef.current = hit.index;
    const id = (hit.item as Reel | undefined)?.id;
    if (id) setActiveId(id);
  }, []);

  // If the viewport height ever changes (window resize, split-screen, browser toolbar), re-pin the list
  // to the current reel so it never rests between two pages.
  const lastHeight = useRef(height);
  useEffect(() => {
    if (lastHeight.current === height) return;
    lastHeight.current = height;
    listRef.current?.scrollToOffset({ offset: indexRef.current * height, animated: false });
  }, [height]);

  // Warm the image cache for the posters either side of the active reel, so a swipe never shows a blank page.
  useEffect(() => {
    const i = reels.findIndex((r) => r.id === activeId);
    [i - 1, i + 1].forEach((n) => {
      const url = reels[n]?.imageUrl?.trim();
      if (url) Image.prefetch(url).catch(() => {});
    });
  }, [activeId, reels]);

  const openCombo = useCallback((reel: Reel) => router.push({ pathname: '/combo/[reelId]', params: { reelId: reel.id } }), []);
  const getItemLayout = useCallback((_: ArrayLike<Reel> | null | undefined, i: number) => ({ length: height, offset: height * i, index: i }), [height]);
  const renderItem = useCallback(
    ({ item }: { item: Reel }) => <ReelItem reel={item} width={width} height={height} active={item.id === activeId} suspended={suspended} onShop={openCombo} />,
    [width, height, activeId, suspended, openCombo],
  );

  return (
    <FlatList
      ref={listRef}
      // The list frame is exactly one page, so the scroll frame, item height and snap interval are identical.
      style={{ width, height }}
      data={reels}
      keyExtractor={keyOf}
      renderItem={renderItem}
      getItemLayout={getItemLayout}
      initialScrollIndex={start}
      // Vertical-only. iOS ignores native paging once snapToInterval is set (RN's ScrollView forces it off) and
      // Android forces it on, so both platforms snap on `height`; web falls back to CSS scroll-snap via pagingEnabled.
      pagingEnabled
      snapToInterval={height}
      snapToAlignment="start"
      decelerationRate="fast"
      disableIntervalMomentum
      directionalLockEnabled
      bounces={false}
      overScrollMode="never"
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      contentInsetAdjustmentBehavior="never"
      onViewableItemsChanged={onViewable}
      viewabilityConfig={VIEWABILITY}
      // Video-friendly window: previous + current + next only. Start with the tapped reel alone.
      initialNumToRender={1}
      maxToRenderPerBatch={2}
      windowSize={3}
      removeClippedSubviews={Platform.OS === 'android'}
    />
  );
}

const keyOf = (r: Reel) => r.id;

function Feed({ feed, startId, viewport }: { feed: Reel[]; startId: string; viewport: Viewport }) {
  // A reel opened from recommendations may not be in the main feed: put it first.
  const reels = useMemo(() => {
    const extra = feed.some((r) => r.id === startId) ? undefined : recallReel(startId);
    return extra ? [extra, ...feed] : feed;
  }, [feed, startId]);
  return <Pager reels={reels} startId={startId} viewport={viewport} />;
}

export default function ReelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const state = useRemote(getReels);
  const startId = String(id);

  // The real available area: whatever this screen's container actually got from the navigator.
  const [viewport, setViewport] = useState<Viewport | null>(null);
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const next = { width: Math.floor(e.nativeEvent.layout.width), height: Math.floor(e.nativeEvent.layout.height) };
    if (next.width <= 0 || next.height <= 0) return;
    setViewport((p) => (p && p.width === next.width && p.height === next.height ? p : next));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: brand.navy }} onLayout={onLayout}>
      <RemoteSection state={state} skeletonHeight={400} empty={{ icon: FilmReel, title: 'No reels yet' }}>
        {(feed) => (viewport ? <Feed feed={feed} startId={startId} viewport={viewport} /> : null)}
      </RemoteSection>
      <PressableScale onPress={() => (router.canGoBack() ? router.back() : router.replace('/vibes'))} accessibilityRole="button" accessibilityLabel="Close reels" style={[styles.close, { top: insets.top + 8 }]}>
        <X size={18} weight="bold" color="#fff" />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  close: { position: 'absolute', left: 16, width: 40, height: 40, borderRadius: 20, backgroundColor: GLASS.bg, borderWidth: StyleSheet.hairlineWidth * 2, borderColor: GLASS.border, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
});
