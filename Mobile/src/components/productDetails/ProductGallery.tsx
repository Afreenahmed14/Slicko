import { ArrowsClockwise, Camera, PlayCircle } from 'phosphor-react-native';
import { ComponentRef, forwardRef, memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { IMG } from '../../data/images';
import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import { ArtImage } from '../home/ArtImage';
import { SafeImage } from '../common/SafeImage';
import { Product360Viewer } from './Product360Viewer';
import { ProductImageViewer, ViewerImage } from './ProductImageViewer';
import { ProductVideo } from './ProductVideo';

export type GalleryHandle = { measure: () => Promise<{ x: number; y: number; width: number; height: number } | null>; current: () => { uri?: string | null; imageKey?: string } };
type Mode = 'photos' | 'video' | '360';
type Props = {
  /** Photos for the selected colour (or the product). */
  images: string[];
  /** Shown instantly (from the card the customer tapped) while the real photos load. */
  hint?: { imageUrl?: string | null; imageKey?: string };
  videoUrl?: string | null;
  spinFrames?: string[] | null;
  loading?: boolean;
  /** Top padding so photos sit under the transparent header. */
  topInset: number;
  resetKey: string;
};

const MIN_SPIN_FRAMES = 8; // fewer frames is not a 360° capture

export const ProductGallery = memo(forwardRef<GalleryHandle, Props>(function ProductGallery({ images, hint, videoUrl, spinFrames, loading, topInset, resetKey }, ref) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const height = Math.round(width * 1.28);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<Mode>('photos');
  const [viewer, setViewer] = useState(false);
  const box = useRef<ComponentRef<typeof View>>(null);
  const list = useRef<FlatList<string>>(null);
  const has360 = !!spinFrames && spinFrames.length >= MIN_SPIN_FRAMES;
  const hasVideo = !!videoUrl;

  // "Expands naturally into the gallery": the hero photo settles from a slightly smaller, dimmer frame.
  const enter = useSharedValue(0.94);
  useEffect(() => {
    enter.value = withSpring(1, { damping: 16, stiffness: 140 });
  }, [enter]);
  const enterStyle = useAnimatedStyle(() => ({ transform: [{ scale: enter.value }], opacity: 0.4 + 0.6 * ((enter.value - 0.94) / 0.06) }));

  // Colour change (or new product): back to the first photo of the new set, immediately.
  useEffect(() => {
    setIndex(0);
    setMode('photos');
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [resetKey]);

  const data = images.length ? images : [];
  useImperativeHandle(ref, () => ({
    measure: () => new Promise((res) => (box.current ? box.current.measureInWindow((x, y, w, h) => res(w && h ? { x, y, width: w, height: h } : null)) : res(null))),
    current: () => ({ uri: data[index] ?? hint?.imageUrl ?? null, imageKey: data.length ? undefined : hint?.imageKey }),
  }), [data, index, hint]);

  const onEnd = useCallback((e: { nativeEvent: { contentOffset: { x: number } } }) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width)), [width]);
  const viewerImages = useMemo<ViewerImage[]>(() => (data.length ? data.map((u) => ({ uri: u })) : [{ uri: hint?.imageUrl, local: hint?.imageKey ? IMG[hint.imageKey] : undefined }]), [data, hint]);

  const modes: { id: Mode; label: string; icon: typeof Camera }[] = [{ id: 'photos', label: 'Photos', icon: Camera }];
  if (hasVideo) modes.push({ id: 'video', label: 'Video', icon: PlayCircle });
  if (has360) modes.push({ id: '360', label: '360°', icon: ArrowsClockwise });

  return (
    <View>
      <View ref={box} collapsable={false} style={{ width, height }}>
      <Animated.View style={[{ width, height, backgroundColor: colors.surfaceMuted }, enterStyle]}>
        {mode === 'photos' ? (
          data.length ? (
            <FlatList
              ref={list}
              data={data}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(u, i) => `${i}:${u}`}
              onMomentumScrollEnd={onEnd}
              getItemLayout={(_d, i) => ({ length: width, offset: width * i, index: i })}
              windowSize={3}
              initialNumToRender={1}
              renderItem={({ item, index: i }) => (
                <Pressable onPress={() => setViewer(true)} accessibilityRole="imagebutton" accessibilityLabel={`Product photo ${i + 1} of ${data.length}. Double tap to view full screen`}>
                  <SafeImage uri={item} style={{ width, height }} label={`Product photo ${i + 1}`} />
                </Pressable>
              )}
            />
          ) : (
            <Pressable style={{ width, height }} onPress={() => (hint?.imageUrl || hint?.imageKey) && setViewer(true)}>
              <ArtImage image={hint} style={{ width, height }} label="Product photo" />
            </Pressable>
          )
        ) : mode === 'video' && videoUrl ? (
          <ProductVideo uri={videoUrl} active />
        ) : spinFrames ? (
          <Product360Viewer frames={spinFrames} />
        ) : null}
        {/* Counter */}
        {mode === 'photos' && data.length > 1 ? (
          <View style={[styles.counter, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]} accessibilityLabel={`Photo ${index + 1} of ${data.length}`}>
            <Text style={{ color: colors.textPrimary, fontSize: 12, fontWeight: '700' }}>{index + 1}/{data.length}</Text>
          </View>
        ) : null}
        {loading && !data.length ? <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surfaceMuted, opacity: 0.35 }]} pointerEvents="none" /> : null}
      </Animated.View>
      </View>

      {/* Dots + media switcher — controls exist only for assets that exist */}
      {mode === 'photos' && data.length > 1 ? (
        <View style={styles.dots}>
          {data.slice(0, 10).map((_u, i) => (
            <View key={i} style={[styles.dot, i === index ? { width: 18, backgroundColor: brand.orange } : { backgroundColor: colors.border }]} />
          ))}
        </View>
      ) : null}
      {modes.length > 1 ? (
        <View style={styles.modes}>
          {modes.map((m) => {
            const on = m.id === mode;
            const I = m.icon;
            return (
              <Pressable key={m.id} onPress={() => setMode(m.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.mode, { backgroundColor: on ? colors.accent : colors.surfaceMuted }]}>
                <I size={15} weight="bold" color={on ? colors.onAccent : colors.textSecondary} />
                <Text style={{ color: on ? colors.onAccent : colors.textSecondary, fontSize: 12.5, fontWeight: '700' }}>{m.label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <ProductImageViewer visible={viewer} images={viewerImages} initialIndex={Math.min(index, viewerImages.length - 1)} onClose={() => setViewer(false)} onIndexChange={(i) => { setIndex(i); list.current?.scrollToIndex({ index: i, animated: false }); }} />
    </View>
  );
}));

const styles = StyleSheet.create({
  counter: { position: 'absolute', right: 14, bottom: 14, paddingHorizontal: 11, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth * 2 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, paddingTop: 12 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  modes: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 12 },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 34, borderRadius: 17 },
});
