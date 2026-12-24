import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { PAYLATER_SLIDES, SLIDE_MS } from '../../constants/payLater';
import { brand } from '../../theme/colors';
import { GUTTER } from '../../theme/spacing';
import { elevation, useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { SCENE_H, SCENE_W, Scene } from './Scenes3D';

const N = PAYLATER_SLIDES.length;
const CARD_H = SCENE_H + 112;

function Slide({ i, pos, width, children }: { i: number; pos: { value: number }; width: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    let d = i - pos.value;
    d = d - N * Math.round(d / N); // shortest way round, so slide 4 turns into slide 1
    const a = Math.abs(d);
    return {
      opacity: Math.max(0, 1 - a * 1.15),
      transform: [{ perspective: 1000 }, { translateX: d * width * 0.6 }, { rotateY: `${-d * 52}deg` }, { scale: 1 - Math.min(a, 1) * 0.14 }],
    };
  });
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.slide, style]}>{children}</Animated.View>;
}

/**
 * "How it works" slideshow. Every few seconds the current slide turns away (3D, around its vertical edge)
 * while the next one turns in, then it loops. Dots show where you are; tap a dot to jump.
 * It pauses when the page isn't in front, and stays still if the phone asks for reduced motion.
 */
export function SlideShow3D({ width, onDark = false }: { width: number; onDark?: boolean }) {
  const theme = useTheme();
  const { colors, typography } = theme;
  const isDark = theme.isDark || onDark;
  const ink = onDark ? '#FFFFFF' : colors.textPrimary;
  const inkSoft = onDark ? '#B7B9C5' : colors.textSecondary;
  const pos = useSharedValue(0);
  const [idx, setIdx] = useState(0);
  const [still, setStill] = useState(false);
  const cur = useRef(0); // the slide number we're heading to (keeps counting up so the turn always goes forward)

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => undefined);
  }, []);

  const goTo = useCallback((target: number) => {
    cur.current = target;
    setIdx(((target % N) + N) % N);
    pos.value = withTiming(target, { duration: still ? 0 : 900, easing: Easing.inOut(Easing.cubic) });
  }, [pos, still]);

  useFocusEffect(
    useCallback(() => {
      if (still) return undefined;
      const id = setInterval(() => goTo(cur.current + 1), SLIDE_MS);
      return () => clearInterval(id);
    }, [goTo, still]),
  );

  const jump = (i: number) => {
    // Pick the same slide at the nearest turn ahead, so a tap never spins the long way back.
    const base = cur.current - (((cur.current % N) + N) % N);
    let t = base + i;
    if (t < cur.current) t += N;
    goTo(t);
  };

  return (
    <View style={[styles.wrap, onDark ? styles.bare : [elevation(theme, 1), { backgroundColor: colors.surface, borderColor: brand.gradientPink + (isDark ? '40' : '28') }], { width, height: CARD_H }]}>
      {onDark ? null : <LinearGradient colors={[brand.gradientPink + (isDark ? '2E' : '1A'), brand.purple + (isDark ? '22' : '0D'), 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />}
      {PAYLATER_SLIDES.map((s, i) => (
        <Slide key={s.id} i={i} pos={pos} width={width}>
          <View accessible accessibilityLabel={`${s.title}. ${s.subtitle}`} style={styles.inner}>
            <Scene id={s.id} dark={isDark} />
            <Text style={[typography.title, styles.title, { color: ink }]}>{s.title}</Text>
            <Text style={[styles.sub, { color: inkSoft }]}>{s.subtitle}</Text>
          </View>
        </Slide>
      ))}
      <View style={styles.dots} accessibilityRole="tablist">
        {PAYLATER_SLIDES.map((s, i) => (
          <PressableScale key={s.id} onPress={() => jump(i)} accessibilityRole="tab" accessibilityLabel={`Slide ${i + 1} of ${N}`} accessibilityState={{ selected: idx === i }} hitSlop={8}>
            <View style={[styles.dot, { width: idx === i ? 22 : 8, backgroundColor: idx === i ? (onDark ? brand.yellow : colors.accent) : onDark ? '#FFFFFF33' : colors.border }]} />
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center', borderRadius: 28, borderWidth: StyleSheet.hairlineWidth * 2, overflow: 'hidden', marginHorizontal: GUTTER },
  bare: { alignSelf: 'center', overflow: 'hidden', borderWidth: 0, borderRadius: 0, marginHorizontal: 0 },
  slide: { alignItems: 'center' },
  inner: { alignItems: 'center', paddingTop: 8, paddingHorizontal: 20, width: '100%' },
  title: { textAlign: 'center', marginTop: 2 },
  sub: { textAlign: 'center', fontSize: 13.5, lineHeight: 19, marginTop: 6, maxWidth: 300 },
  dots: { position: 'absolute', bottom: 14, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
});
