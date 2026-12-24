import { X } from 'phosphor-react-native';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Image, ImageSourcePropType, Modal, PanResponder, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../theme/theme';

export type ViewerImage = { uri?: string | null; local?: ImageSourcePropType };

const dist = (t: readonly { pageX: number; pageY: number }[]) => Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);

/** Pinch-to-zoom + pan + double-tap, built on PanResponder (no extra native dependency). */
const ZoomableImage = memo(function ZoomableImage({ image, w, h, onZoom }: { image: ViewerImage; w: number; h: number; onZoom: (z: boolean) => void }) {
  const scale = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const g = useRef({ s: 1, x: 0, y: 0, d0: 0, s0: 1, lastTap: 0, pinching: false });

  const clamp = () => {
    const c = g.current;
    const maxX = (w * (c.s - 1)) / 2;
    const maxY = (h * (c.s - 1)) / 2;
    c.x = Math.max(-maxX, Math.min(maxX, c.x));
    c.y = Math.max(-maxY, Math.min(maxY, c.y));
  };
  const apply = (animated: boolean) => {
    const c = g.current;
    if (animated) {
      scale.value = withSpring(c.s, { damping: 18 });
      tx.value = withSpring(c.x, { damping: 18 });
      ty.value = withSpring(c.y, { damping: 18 });
    } else {
      scale.value = c.s;
      tx.value = c.x;
      ty.value = c.y;
    }
    onZoom(c.s > 1.02);
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (e, gs) => e.nativeEvent.touches.length >= 2 || (g.current.s > 1.02 && (Math.abs(gs.dx) > 2 || Math.abs(gs.dy) > 2)),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          const c = g.current;
          c.pinching = false;
          const now = Date.now();
          if (e.nativeEvent.touches.length === 1 && now - c.lastTap < 280) {
            c.s = c.s > 1.02 ? 1 : 2.4;
            c.x = 0;
            c.y = 0;
            apply(true);
          }
          c.lastTap = now;
        },
        onPanResponderMove: (e, gs) => {
          const c = g.current;
          const t = e.nativeEvent.touches;
          if (t.length >= 2) {
            const d = dist(t);
            if (!c.pinching) {
              c.pinching = true;
              c.d0 = d;
              c.s0 = c.s;
            }
            c.s = Math.max(1, Math.min(5, (c.s0 * d) / c.d0));
            clamp();
            apply(false);
          } else if (c.s > 1.02) {
            tx.value = Math.max(-(w * (c.s - 1)) / 2, Math.min((w * (c.s - 1)) / 2, c.x + gs.dx));
            ty.value = Math.max(-(h * (c.s - 1)) / 2, Math.min((h * (c.s - 1)) / 2, c.y + gs.dy));
          }
        },
        onPanResponderRelease: (_e, gs) => {
          const c = g.current;
          if (!c.pinching && c.s > 1.02) {
            c.x += gs.dx;
            c.y += gs.dy;
          }
          if (c.s < 1.05) {
            c.s = 1;
            c.x = 0;
            c.y = 0;
          }
          clamp();
          apply(true);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [w, h],
  );
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }] }));
  const source: ImageSourcePropType | undefined = image.uri ? { uri: image.uri } : image.local;
  return (
    <View style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center' }} {...pan.panHandlers}>
      <Animated.View style={[{ width: w, height: h }, style]}>
        {source ? <Image source={source} style={{ width: w, height: h }} resizeMode="contain" /> : null}
      </Animated.View>
    </View>
  );
});

type Props = { visible: boolean; images: ViewerImage[]; initialIndex: number; onClose: () => void; onIndexChange?: (i: number) => void };

/** Full-screen gallery: swipe between photos, pinch / double-tap to zoom. */
export function ProductImageViewer({ visible, images, initialIndex, onClose, onIndexChange }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const fade = useSharedValue(0);
  const list = useRef<FlatList<ViewerImage>>(null);

  useEffect(() => {
    if (visible) {
      setIndex(initialIndex);
      setZoomed(false);
      fade.value = withTiming(1, { duration: 220 });
    } else fade.value = 0;
  }, [visible, initialIndex, fade]);
  const bg = useAnimatedStyle(() => ({ opacity: fade.value }));
  const onMomentumEnd = useCallback(
    (e: { nativeEvent: { contentOffset: { x: number } } }) => {
      const i = Math.round(e.nativeEvent.contentOffset.x / width);
      setIndex(i);
      onIndexChange?.(i);
    },
    [width, onIndexChange],
  );

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.scheme === 'dark' ? '#000' : colors.background }, bg]} />
      <Animated.View style={[StyleSheet.absoluteFill, bg]}>
        <FlatList
          ref={list}
          data={images}
          horizontal
          pagingEnabled
          scrollEnabled={!zoomed}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={Math.min(initialIndex, Math.max(0, images.length - 1))}
          getItemLayout={(_d, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(_it, i) => String(i)}
          onMomentumScrollEnd={onMomentumEnd}
          renderItem={({ item }) => <ZoomableImage image={item} w={width} h={height - insets.top - insets.bottom - 80} onZoom={setZoomed} />}
          style={{ marginTop: insets.top + 40 }}
          windowSize={3}
        />
        <View style={[styles.top, { top: insets.top + 8 }]}>
          <View style={[styles.counter, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
            <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>{index + 1} / {images.length}</Text>
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close full-screen view" hitSlop={10} style={[styles.close, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
            <X size={20} color={colors.textPrimary} weight="bold" />
          </Pressable>
        </View>
        <Text style={[styles.tip, { color: colors.textMuted, bottom: insets.bottom + 16 }]}>Pinch or double-tap to zoom</Text>
      </Animated.View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  counter: { paddingHorizontal: 14, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth * 2 },
  close: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth * 2 },
  tip: { position: 'absolute', alignSelf: 'center', fontSize: 12 },
});
