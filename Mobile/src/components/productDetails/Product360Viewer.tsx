import { ArrowsLeftRight } from 'phosphor-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, PanResponder, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../theme/theme';

/**
 * Real 360° viewer: drag horizontally to scrub through the product's captured spin frames.
 * It is only rendered when the backend supplies a genuine multi-frame spin set
 * (never ordinary product photos). Frames are preloaded before the controls appear.
 */
export function Product360Viewer({ frames }: { frames: string[] }) {
  const { colors } = useTheme();
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const start = useRef(0);
  const width = useRef(300);
  const n = frames.length;

  useEffect(() => {
    let live = true;
    setLoaded(0);
    frames.forEach((u) => Image.prefetch(u).catch(() => {}).finally(() => live && setLoaded((c) => c + 1)));
    return () => {
      live = false;
    };
  }, [frames]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > 4,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          start.current = index;
        },
        onPanResponderMove: (_e, g) => {
          // one full drag across the view = one full rotation
          const delta = Math.round((-g.dx / width.current) * n);
          setIndex((((start.current + delta) % n) + n) % n);
        },
      }),
    [index, n],
  );

  const ready = loaded >= n;
  return (
    <View style={[styles.fill, { backgroundColor: colors.surfaceMuted }]} onLayout={(e) => (width.current = e.nativeEvent.layout.width)} {...pan.panHandlers}>
      <Image source={{ uri: frames[index] }} style={styles.fill} resizeMode="contain" accessibilityLabel={`360 degree view, frame ${index + 1} of ${n}`} />
      <View style={[styles.hint, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
        <ArrowsLeftRight size={14} color={colors.textPrimary} />
        <Text style={{ color: colors.textPrimary, fontSize: 12, fontWeight: '600' }}>{ready ? 'Drag to rotate' : `Loading ${loaded}/${n}…`}</Text>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  fill: { flex: 1 },
  hint: { position: 'absolute', bottom: 14, alignSelf: 'center', flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 12, height: 30, borderRadius: 15, borderWidth: StyleSheet.hairlineWidth * 2 },
});
