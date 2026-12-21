import { LinearGradient } from 'expo-linear-gradient';
import { memo, useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import Animated, {
  Easing, Extrapolation, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withTiming,
} from 'react-native-reanimated';

import { releaseBadge } from '../../store/cartUi';

export type Rect = { x: number; y: number; width: number; height: number };
export type FlightRequest = { source: ImageSourcePropType; from: Rect; to: { x: number; y: number }; units: number; /** Called once, the moment the folded product reaches the cart. */ onLand?: () => void };
export type FlightHandle = { play: (req: FlightRequest) => void };

type Flight = FlightRequest & { id: number };
const DURATION = 1320;
const PAPER = ['#FFE9D6', '#FFC79C'] as const;

/**
 * SLICKO signature Add-to-Bag animation — a LAYERED folding illusion (not a true 3D fold):
 * the captured product photo is cut into four quadrants that fold in on themselves (left over right,
 * then top over bottom, with a paper-coloured reverse side), crease into a small rotated diamond,
 * then travel along a quadratic Bézier curve into the cart icon. Everything is driven by ONE shared
 * value on the UI thread (opacity / scale / rotation / translation only), so it never blocks JS.
 * Several flights can run at once (rapid additions); each cleans up after itself.
 */
export const ProductToCartAnimation = memo(
  forwardRef<FlightHandle>(function ProductToCartAnimation(_props, ref) {
    const [flights, setFlights] = useState<Flight[]>([]);
    const seq = useRef(0);
    useImperativeHandle(ref, () => ({ play: (req) => setFlights((f) => [...f.slice(-3), { ...req, id: ++seq.current }]) }), []);
    const done = useCallback((id: number) => setFlights((f) => f.filter((x) => x.id !== id)), []);
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {flights.map((f) => <FlightView key={f.id} flight={f} onDone={done} />)}
      </View>
    );
  }),
);

const FlightView = memo(function FlightView({ flight, onDone }: { flight: Flight; onDone: (id: number) => void }) {
  const { from, to, source, units, id, onLand } = flight;
  const p = useSharedValue(0);
  const released = useRef(false);
  const release = useCallback((landed: boolean) => {
    if (released.current) return;
    released.current = true;
    releaseBadge(units); // badge ticks up exactly on arrival (or immediately if the screen is left mid-flight)
    if (landed) onLand?.();
  }, [units, onLand]);

  // Keep the on-screen footprint sane on any device: fold a card at most 220pt wide.
  const w = Math.min(from.width, 220);
  const h = from.height * (w / from.width);
  const x0 = from.x + (from.width - w) / 2;
  const y0 = from.y + (from.height - h) / 2;
  const hw = w / 2;
  const hh = h / 2;
  const startX = x0 + hw * 1.5; // centre of the bottom-right quadrant: where the folded stack ends up
  const startY = y0 + hh * 1.5;
  const ctrlX = (startX + to.x) / 2 - 60;
  const ctrlY = Math.min(startY, to.y) - 140; // arcs upward, then drops into the icon
  const endScale = Math.max(0.12, 26 / hw);

  useEffect(() => {
    p.value = withTiming(1, { duration: DURATION, easing: Easing.linear }, (finished) => {
      if (finished) runOnJS(finish)();
    });
    const land = setTimeout(() => release(true), DURATION * 0.94);
    return () => {
      clearTimeout(land);
      release(false); // leaving the screen mid-flight must never leave the badge held back
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function finish() {
    release(true);
    onDone(id);
  }

  const seg = (v: number, a: number, b: number) => {
    'worklet';
    return interpolate(v, [a, b], [0, 1], Extrapolation.CLAMP);
  };
  const ease = (t: number) => {
    'worklet';
    return t * t * (3 - 2 * t);
  };

  const wrap = useAnimatedStyle(() => {
    const t = ease(seg(p.value, 0.5, 1));
    const u = 1 - t;
    const px = u * u * startX + 2 * u * t * ctrlX + t * t * to.x;
    const py = u * u * startY + 2 * u * t * ctrlY + t * t * to.y;
    const pinch = ease(seg(p.value, 0.42, 0.56));
    const scale = interpolate(pinch, [0, 1], [1, 0.8]) * interpolate(t, [0, 1], [1, endScale / 0.8]);
    return {
      opacity: interpolate(p.value, [0, 0.04, 0.9, 1], [0, 1, 1, 0], Extrapolation.CLAMP),
      transform: [
        { translateX: px - startX }, { translateY: py - startY },
        { rotate: `${interpolate(pinch, [0, 1], [0, 45]) + t * 200}deg` },
        { scale },
      ],
    };
  });

  const f1 = (v: number) => {
    'worklet';
    return ease(seg(v, 0.02, 0.24));
  };
  const f2 = (v: number) => {
    'worklet';
    return ease(seg(v, 0.26, 0.48));
  };
  const leftTop = useAnimatedStyle(() => ({ transform: [{ perspective: 700 }, { rotateY: `${-180 * f1(p.value)}deg` }] }));
  const leftBottom = useAnimatedStyle(() => ({ transform: [{ perspective: 700 }, { rotateY: `${-180 * f1(p.value)}deg` }] }));
  const topGroup = useAnimatedStyle(() => ({ transform: [{ perspective: 700 }, { rotateX: `${180 * f2(p.value)}deg` }] }));
  const paper1 = useAnimatedStyle(() => ({ opacity: f1(p.value) > 0.5 ? 1 : 0 }));
  const shade1 = useAnimatedStyle(() => ({ opacity: 0.35 * Math.sin(Math.PI * f1(p.value)) }));
  const paper2 = useAnimatedStyle(() => ({ opacity: f2(p.value) > 0.5 ? 1 : 0 }));
  const shade2 = useAnimatedStyle(() => ({ opacity: 0.35 * Math.sin(Math.PI * f2(p.value)) }));

  const crop = (qx: 0 | 1, qy: 0 | 1) => (
    <Image source={source} resizeMode="cover" style={{ position: 'absolute', width: w, height: h, left: -qx * hw, top: -qy * hh }} />
  );
  const Paper = ({ style }: { style: object }) => (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <LinearGradient colors={PAPER} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
  const Shade = ({ style }: { style: object }) => <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }, style]} />;

  return (
    <Animated.View style={[{ position: 'absolute', left: x0, top: y0, width: w, height: h, transformOrigin: '75% 75%' }, wrap]}>
      {/* bottom row */}
      <View style={{ position: 'absolute', left: 0, top: hh, width: w, height: hh }}>
        <View style={[styles.quad, { left: hw, width: hw, height: hh }]}>{crop(1, 1)}</View>
        <Animated.View style={[styles.quad, { left: 0, width: hw, height: hh, transformOrigin: 'right center' }, leftBottom]}>
          {crop(0, 1)}
          <Shade style={shade1} />
          <Paper style={paper1} />
        </Animated.View>
      </View>
      {/* top row (folds down over the bottom row) */}
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: w, height: hh, transformOrigin: 'center bottom' }, topGroup]}>
        <View style={[styles.quad, { left: hw, width: hw, height: hh }]}>{crop(1, 0)}</View>
        <Animated.View style={[styles.quad, { left: 0, width: hw, height: hh, transformOrigin: 'right center' }, leftTop]}>
          {crop(0, 0)}
          <Shade style={shade1} />
          <Paper style={paper1} />
        </Animated.View>
        <Shade style={shade2} />
        <Paper style={paper2} />
      </Animated.View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  quad: { position: 'absolute', top: 0, overflow: 'hidden' },
});
