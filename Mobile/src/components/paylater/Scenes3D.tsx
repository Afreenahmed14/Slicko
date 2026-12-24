import type { ReactNode } from 'react';
import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { brand } from '../../theme/colors';
import { BalanceIcon3D, OrdersIcon3D } from '../profile/Icons3D';
import { lavender, softPink } from '../profile/tokens';

/**
 * The four illustrations for the PayLater slideshow. Each is drawn with SVG shapes, gradients and a thick
 * "extruded" edge in the SLICKO brand colours (no image files), then floats and sways so it feels 3D.
 */
export const SCENE_W = 260;
export const SCENE_H = 220;

/** Bobs up and down (and tilts a little) forever. */
function Float({ children, delay = 0, amp = 6, period = 2400, tilt = 4, style }: { children: ReactNode; delay?: number; amp?: number; period?: number; tilt?: number; style?: object }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: period, easing: Easing.inOut(Easing.sin) }), withTiming(-1, { duration: period, easing: Easing.inOut(Easing.sin) })), -1, true));
  }, [t, delay, period]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: t.value * -amp }, { rotate: `${t.value * tilt}deg` }] }));
  return <Animated.View style={[styles.abs, style, a]}>{children}</Animated.View>;
}

/** Slow 3D sway of the whole illustration. */
function Sway({ children }: { children: ReactNode }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withSequence(withTiming(1, { duration: 3200, easing: Easing.inOut(Easing.sin) }), withTiming(-1, { duration: 3200, easing: Easing.inOut(Easing.sin) })), -1, true);
  }, [t]);
  const a = useAnimatedStyle(() => ({ transform: [{ perspective: 800 }, { rotateY: `${t.value * 9}deg` }, { rotateX: `${t.value * -3}deg` }, { translateY: t.value * -4 }] }));
  return <Animated.View style={[styles.abs, styles.fill, a]}>{children}</Animated.View>;
}

const Grad = ({ id, a, b }: { id: string; a: string; b: string }) => (
  <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <Stop offset="0" stopColor={a} />
    <Stop offset="1" stopColor={b} />
  </LinearGradient>
);

/** A glossy coin with a ₹ mark (a small floating decoration). */
function Coin({ size = 34 }: { size?: number }) {
  const u = useId().replace(/\W/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Defs><Grad id={`${u}c`} a={brand.yellow} b={brand.orange} /></Defs>
      <Circle cx="20" cy="23" r="16" fill={brand.orange} />
      <Circle cx="20" cy="20" r="16" fill={`url(#${u}c)`} />
      <Circle cx="20" cy="20" r="11" fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={2} />
      <SvgText x="20" y="26" fontSize="16" fontWeight="900" fill="#FFFFFF" textAnchor="middle">₹</SvgText>
    </Svg>
  );
}

function Sparkle({ size = 18, color = brand.yellow }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z" fill={color} />
    </Svg>
  );
}

/** Soft round backdrop behind each illustration. */
function Backdrop({ tint, dark }: { tint: string; dark: boolean }) {
  return (
    <View pointerEvents="none" style={[styles.abs, { left: 30, top: 14, width: 200, height: 200, borderRadius: 100, backgroundColor: tint, opacity: dark ? 0.22 : 0.55 }]} />
  );
}

function CalendarArt() {
  const u = useId().replace(/\W/g, '');
  const cells = [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => ({ r, c })));
  return (
    <Svg width={SCENE_W} height={SCENE_H} viewBox="0 0 200 170" style={styles.abs}>
      <Defs>
        <Grad id={`${u}h`} a={brand.orange} b={brand.gradientPink} />
        <Grad id={`${u}b`} a={brand.pink} b={brand.purple} />
        <Grad id={`${u}d`} a={brand.yellow} b={brand.orange} />
      </Defs>
      <Ellipse cx="100" cy="158" rx="60" ry="7" fill="#000" opacity={0.16} />
      <Rect x="44" y="34" width="112" height="112" rx="14" fill={`url(#${u}b)`} transform="translate(9 9)" />
      <Rect x="44" y="30" width="112" height="112" rx="14" fill="#FFFFFF" />
      <Path d="M44 44 a14 14 0 0 1 14 -14 H142 a14 14 0 0 1 14 14 V62 H44 Z" fill={`url(#${u}h)`} />
      {[64, 88, 112, 136].map((x) => <Rect key={x} x={x - 4} y="19" width="8" height="22" rx="4" fill="#FFFFFF" stroke={brand.pink} strokeWidth={2} />)}
      {cells.map(({ r, c }) => (r === 1 && c === 2 ? null : <Rect key={`${r}${c}`} x={55 + c * 24} y={72 + r * 21} width="18" height="14" rx="4" fill={lavender} />))}
      <G>
        <Rect x="103" y="93" width="18" height="14" rx="4" fill={`url(#${u}d)`} />
        <SvgText x="112" y="104.5" fontSize="11" fontWeight="900" fill="#FFFFFF" textAnchor="middle">₹</SvgText>
      </G>
      <Path d="M51 118 l5 5 l9 -10" stroke={brand.blue} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

function PhoneArt() {
  const u = useId().replace(/\W/g, '');
  return (
    <Svg width={SCENE_W} height={SCENE_H} viewBox="0 0 200 170" style={styles.abs}>
      <Defs>
        <Grad id={`${u}s`} a={brand.blue} b={brand.purple} />
        <Grad id={`${u}k`} a={brand.gradientPink} b={brand.orange} />
      </Defs>
      <Ellipse cx="100" cy="160" rx="46" ry="6" fill="#000" opacity={0.16} />
      <Rect x="58" y="14" width="86" height="142" rx="18" fill={brand.purple} transform="translate(8 7)" />
      <Rect x="58" y="14" width="86" height="142" rx="18" fill={brand.navy} />
      <Rect x="64" y="22" width="74" height="126" rx="12" fill={`url(#${u}s)`} />
      <Rect x="88" y="17" width="26" height="5" rx="2.5" fill="#000" opacity={0.5} />
      <Circle cx="101" cy="68" r="22" fill="#FFFFFF" opacity={0.95} />
      <Path d="M90 69 l8 8 l14 -16" stroke={brand.purple} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Rect x="78" y="102" width="46" height="7" rx="3.5" fill="#FFFFFF" opacity={0.85} />
      <Rect x="86" y="114" width="30" height="6" rx="3" fill="#FFFFFF" opacity={0.5} />
      <Rect x="76" y="128" width="50" height="14" rx="7" fill={`url(#${u}k)`} />
      <SvgText x="101" y="138.5" fontSize="8" fontWeight="800" fill="#FFFFFF" textAnchor="middle">PAY</SvgText>
    </Svg>
  );
}

function DeliveryArt() {
  return (
    <View style={[styles.abs, styles.fill]}>
      <Svg width={SCENE_W} height={SCENE_H} viewBox="0 0 200 170" style={styles.abs}>
        <Ellipse cx="108" cy="150" rx="62" ry="8" fill="#000" opacity={0.16} />
        {[0, 1, 2].map((i) => <Rect key={i} x={8 + i * 6} y={70 + i * 20} width={36 - i * 8} height="6" rx="3" fill={brand.orange} opacity={0.55 - i * 0.12} />)}
      </Svg>
      <View style={[styles.abs, { left: 58, top: 16 }]}><OrdersIcon3D size={150} /></View>
    </View>
  );
}

function ControlArt() {
  const u = useId().replace(/\W/g, '');
  return (
    <View style={[styles.abs, styles.fill]}>
      <View style={[styles.abs, { left: 52, top: 30 }]}><BalanceIcon3D size={150} /></View>
      <Svg width={SCENE_W} height={SCENE_H} viewBox="0 0 200 170" style={styles.abs} pointerEvents="none">
        <Defs><Grad id={`${u}x`} a={brand.blue} b={brand.purple} /></Defs>
        <Path d="M150 18 L174 27 V50 C174 66 164 75 150 80 C136 75 126 66 126 50 V27 Z" fill={brand.navy} transform="translate(3 4)" opacity={0.35} />
        <Path d="M150 18 L174 27 V50 C174 66 164 75 150 80 C136 75 126 66 126 50 V27 Z" fill={`url(#${u}x)`} />
        <Path d="M139 49 l8 8 l14 -15" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </View>
  );
}

export type SceneId = 'calendar' | 'upi' | 'delivery' | 'control';

/** One illustration with its backdrop and floating extras. `dark` only softens the backdrop. */
export function Scene({ id, dark }: { id: SceneId; dark: boolean }) {
  const tint = id === 'calendar' ? softPink : id === 'upi' ? lavender : id === 'delivery' ? '#FFE9D6' : softPink;
  return (
    <View style={{ width: SCENE_W, height: SCENE_H }}>
      <Backdrop tint={id === 'delivery' ? brand.orange : id === 'upi' ? brand.purple : brand.gradientPink} dark={dark} />
      <View pointerEvents="none" style={[styles.abs, { left: 30, top: 14, width: 200, height: 200, borderRadius: 100, backgroundColor: tint, opacity: dark ? 0 : 0.5 }]} />
      <Sway>
        {id === 'calendar' ? <CalendarArt /> : id === 'upi' ? <PhoneArt /> : id === 'delivery' ? <DeliveryArt /> : <ControlArt />}
      </Sway>
      <Float delay={0} style={{ left: 6, top: 28 }}><Coin size={36} /></Float>
      <Float delay={600} amp={8} period={2900} style={{ right: 8, top: 112 }}><Coin size={28} /></Float>
      <Float delay={300} amp={5} period={2100} style={{ right: 26, top: 14 }}><Sparkle size={20} /></Float>
      <Float delay={900} amp={5} period={2600} style={{ left: 22, bottom: 26 }}><Sparkle size={14} color={brand.gradientPink} /></Float>
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute' },
  fill: { left: 0, top: 0, width: SCENE_W, height: SCENE_H },
});
