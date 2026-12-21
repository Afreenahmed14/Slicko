import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { brand } from '../../theme/colors';
import { BAG_H, BAG_W, WHEELS, WHEEL_R } from './cartEntranceMath';

/**
 * Layered trolley artwork. Every piece is a separate component so the animation can move
 * them independently (body, wheels, bags, shadow). Colours: SLICKO pink / orange / yellow
 * plus white/black alpha for depth — no blue or purple.
 */
const Grad = ({ id, a, b, c }: { id: string; a: string; b: string; c?: string }) =>
  c ? (
    <LinearGradient id={id} x1="0" y1="1" x2="1" y2="0">
      <Stop offset="0" stopColor={a} />
      <Stop offset="0.6" stopColor={b} />
      <Stop offset="1" stopColor={c} />
    </LinearGradient>
  ) : (
    <LinearGradient id={id} x1="0" y1="1" x2="1" y2="0">
      <Stop offset="0" stopColor={a} />
      <Stop offset="1" stopColor={b} />
    </LinearGradient>
  );

const H = (size: number) => (size * 130) / 160;

/** Interior + back rim: what you see through the basket opening. Bags are drawn on top of this. */
export const TrolleyBack = memo(function TrolleyBack({ size }: { size: number }) {
  return (
    <Svg width={size} height={H(size)} viewBox="0 0 160 130">
      <Defs><Grad id="tbk" a={brand.gradientPink} b={brand.orange} /></Defs>
      <Path d="M38 30 L152 30 L144 82 L40 82 Z" fill="url(#tbk)" />
      <Path d="M38 30 L152 30 L144 82 L40 82 Z" fill="#000" opacity={0.42} />
      <Path d="M26 40 L38 30 L152 30 L140 40 Z" fill="#000" opacity={0.2} />
      <Path d="M38 30 L152 30" stroke="#fff" strokeWidth={1.6} opacity={0.4} strokeLinecap="round" />
    </Svg>
  );
});

/** Front face, side face, mesh, rim, frame and handle (+ caster forks). Drawn above the bags. */
export const TrolleyFront = memo(function TrolleyFront({ size }: { size: number }) {
  return (
    <Svg width={size} height={H(size)} viewBox="0 0 160 130">
      <Defs><Grad id="tfr" a={brand.gradientPink} b={brand.orange} c={brand.yellow} /></Defs>
      {/* side (depth) face */}
      <Path d="M140 40 L152 30 L144 82 L130 92 Z" fill="url(#tfr)" />
      <Path d="M140 40 L152 30 L144 82 L130 92 Z" fill="#000" opacity={0.24} />
      {/* front face */}
      <Path d="M26 40 L140 40 L130 92 L38 92 Z" fill="url(#tfr)" />
      <Path d="M30 42 L46 42 L52 90 L41 90 Z" fill="#fff" opacity={0.24} />
      {[56, 80, 104, 126].map((x, i) => (
        <Line key={x} x1={x} y1={42} x2={x - 6 + i * 0.5} y2={90} stroke="#fff" strokeWidth={1.4} opacity={0.34} />
      ))}
      <Line x1={30} y1={58} x2={138} y2={58} stroke="#fff" strokeWidth={1.4} opacity={0.34} />
      <Line x1={34} y1={75} x2={134} y2={75} stroke="#fff" strokeWidth={1.4} opacity={0.34} />
      {/* rim lip highlight */}
      <Path d="M26 40 L140 40 L152 30" stroke="#fff" strokeWidth={2} opacity={0.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* base rail + handle */}
      <Path d="M38 95 L134 95" stroke="url(#tfr)" strokeWidth={4.5} strokeLinecap="round" />
      <Path d="M136 92 L149 20" stroke="url(#tfr)" strokeWidth={5} strokeLinecap="round" />
      <Path d="M143 19 L159 15" stroke="url(#tfr)" strokeWidth={7} strokeLinecap="round" />
      <Path d="M144 17.5 L157 14.2" stroke="#fff" strokeWidth={1.6} opacity={0.55} strokeLinecap="round" />
      {/* caster forks */}
      {WHEELS.map((w) => (
        <Rect key={w.x} x={w.x - 2.5} y={95} width={5} height={9} rx={2} fill="#000" opacity={0.5} />
      ))}
    </Svg>
  );
});

/** One wheel (diameter in px). Spokes make the rotation visible. Tire colour comes from the theme. */
export const Wheel = memo(function Wheel({ size, tire, ring }: { size: number; tire: string; ring: string }) {
  const c = 50;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={c} cy={c} r={48} fill={tire} />
      <Circle cx={c} cy={c} r={33} fill="none" stroke={ring} strokeWidth={6} opacity={0.9} />
      {[0, 72, 144, 216, 288].map((a) => (
        <Line key={a} x1={c} y1={c} x2={c + 31 * Math.sin((a * Math.PI) / 180)} y2={c - 31 * Math.cos((a * Math.PI) / 180)} stroke={ring} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
      ))}
      <Circle cx={c} cy={c} r={10} fill={brand.gradientPink} />
      <Circle cx={c - 3} cy={c - 3} r={3.2} fill="#fff" opacity={0.7} />
    </Svg>
  );
});

export const wheelDiameter = (scale: number) => WHEEL_R * 2 * scale;

export const GroundShadow = memo(function GroundShadow({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 0.1} viewBox="0 0 100 10">
      <Ellipse cx={50} cy={5} rx={48} ry={4.4} fill="#000" opacity={0.26} />
      <Ellipse cx={50} cy={5} rx={32} ry={2.6} fill="#000" opacity={0.2} />
    </Svg>
  );
});

/** Fashion shopping bag. `w` in px; height follows the art ratio. */
export const BagArt = memo(function BagArt({ w, variant }: { w: number; variant: 0 | 1 | 2 }) {
  const h = (w * BAG_H) / BAG_W;
  const id = `bg${variant}`;
  const cols = variant === 0 ? [brand.gradientPink, brand.orange] : variant === 2 ? [brand.orange, brand.yellow] : ['#fff', '#fff'];
  const handle = variant === 1 ? brand.gradientPink : '#fff';
  return (
    <Svg width={w} height={h} viewBox="0 0 60 76">
      <Defs><Grad id={id} a={cols[0]} b={cols[1]} /></Defs>
      <Path d="M20 24 C20 4 40 4 40 24" stroke={handle} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      <Path d="M6 22 L54 22 L58 70 Q58 74 54 74 L6 74 Q2 74 2 70 Z" fill={`url(#${id})`} />
      <Path d="M42 22 L54 22 L58 70 Q58 74 54 74 L46 74 Z" fill="#000" opacity={0.16} />
      <Path d="M6 22 L54 22 L54.6 28 L5.4 28 Z" fill="#fff" opacity={variant === 1 ? 0.0 : 0.28} />
      {variant === 1 ? <Rect x={2.6} y={44} width={54.8} height={10} fill={brand.gradientPink} /> : null}
      {variant !== 1 ? <Circle cx={30} cy={48} r={6} fill="#fff" opacity={0.92} /> : null}
      {variant !== 1 ? <Circle cx={30} cy={48} r={2.6} fill={cols[0]} /> : null}
      <Path d="M8 26 L14 26 L11 72 L5 70 Z" fill="#fff" opacity={0.2} />
    </Svg>
  );
});
