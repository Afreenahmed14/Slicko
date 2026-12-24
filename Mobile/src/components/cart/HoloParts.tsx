import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, Line, LinearGradient, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';

import { brand } from '../../theme/colors';

/** All holographic art uses only the SLICKO pink / orange / yellow tokens plus white/black alpha. */
const Strokes = ({ id }: { id: string }) => (
  <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <Stop offset="0" stopColor={brand.gradientPink} />
    <Stop offset="0.65" stopColor={brand.orange} />
    <Stop offset="1" stopColor={brand.yellow} />
  </LinearGradient>
);

export const HoloGlow = memo(function HoloGlow({ size, strength = 1 }: { size: number; strength?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="hgl" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={brand.gradientPink} stopOpacity={0.5 * strength} />
          <Stop offset="0.5" stopColor={brand.orange} stopOpacity={0.16 * strength} />
          <Stop offset="1" stopColor={brand.orange} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={50} cy={50} r={50} fill="url(#hgl)" />
    </Svg>
  );
});

/** Projection disc (viewed at a low angle). */
export const DiscArt = memo(function DiscArt({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 0.28} viewBox="0 0 160 45">
      <Defs>
        <Strokes id="hds" />
        <RadialGradient id="hdf" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={brand.gradientPink} stopOpacity={0.55} />
          <Stop offset="1" stopColor={brand.gradientPink} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={80} cy={22} rx={76} ry={20} fill="url(#hdf)" />
      <Ellipse cx={80} cy={22} rx={76} ry={20} fill="none" stroke="url(#hds)" strokeWidth={1.6} opacity={0.9} />
      <Ellipse cx={80} cy={22} rx={50} ry={13} fill="none" stroke="url(#hds)" strokeWidth={1.2} opacity={0.7} />
      <Ellipse cx={80} cy={22} rx={22} ry={6} fill="none" stroke="#fff" strokeWidth={1} opacity={0.5} />
    </Svg>
  );
});

/** Vertical light cone above the disc. */
export const BeamArt = memo(function BeamArt({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 100 100" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="hbm" x1="0" y1="1" x2="0" y2="0">
          <Stop offset="0" stopColor={brand.gradientPink} stopOpacity={0.5} />
          <Stop offset="0.55" stopColor={brand.orange} stopOpacity={0.14} />
          <Stop offset="1" stopColor={brand.orange} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Polygon points="18,100 82,100 100,0 0,0" fill="url(#hbm)" />
      <Line x1={18} y1={100} x2={0} y2={0} stroke={brand.gradientPink} strokeWidth={0.6} opacity={0.35} />
      <Line x1={82} y1={100} x2={100} y2={0} stroke={brand.gradientPink} strokeWidth={0.6} opacity={0.35} />
    </Svg>
  );
});

/** Glowing wireframe cart — the interior and back rim. Products are drawn on top of this. */
export const CartBack = memo(function CartBack({ size }: { size: number }) {
  return (
    <Svg width={size} height={(size * 130) / 160} viewBox="0 0 160 130">
      <Defs><Strokes id="hcb" /></Defs>
      <Path d="M30 42 L40 86 Q82 96 124 86 L134 42 Z" fill="#000" opacity={0.34} />
      <Ellipse cx={82} cy={40} rx={56} ry={11} fill="#000" opacity={0.5} />
      <Ellipse cx={82} cy={40} rx={56} ry={11} fill="none" stroke="url(#hcb)" strokeWidth={2} opacity={0.85} />
    </Svg>
  );
});

/** Glass front panel, rim, handle and wheels. Drawn above products so they appear to drop inside. */
export const CartFront = memo(function CartFront({ size }: { size: number }) {
  return (
    <Svg width={size} height={(size * 130) / 160} viewBox="0 0 160 130">
      <Defs>
        <Strokes id="hcs" />
        <LinearGradient id="hcf" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={brand.gradientPink} stopOpacity={0.42} />
          <Stop offset="1" stopColor={brand.orange} stopOpacity={0.2} />
        </LinearGradient>
      </Defs>
      <Path d="M26 40 Q82 62 138 40 L124 88 Q82 98 40 88 Z" fill="url(#hcf)" />
      <Path d="M30 56 Q82 76 134 56" stroke="#fff" strokeWidth={1} opacity={0.26} fill="none" />
      <Path d="M34 72 Q82 90 130 72" stroke="#fff" strokeWidth={1} opacity={0.26} fill="none" />
      {[[54, 50, 58, 92], [82, 57, 82, 95], [110, 50, 106, 92]].map(([x1, y1, x2, y2]) => (
        <Line key={x1} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={1} opacity={0.26} />
      ))}
      <Path d="M26 40 Q82 62 138 40 L124 88 Q82 98 40 88 Z" fill="none" stroke="url(#hcs)" strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M24 40 Q82 64 140 40" fill="none" stroke="url(#hcs)" strokeWidth={2.8} strokeLinecap="round" />
      <Path d="M30 41 Q82 64 134 41" fill="none" stroke="#fff" strokeWidth={0.9} opacity={0.6} />
      <Path d="M26 42 L16 16 L2 16" fill="none" stroke="url(#hcs)" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M54 94 L54 102 M112 94 L112 102" stroke="url(#hcs)" strokeWidth={2} strokeLinecap="round" />
      {[54, 112].map((x) => (
        <Circle key={x} cx={x} cy={110} r={8} fill="#000" fillOpacity={0.45} stroke="url(#hcs)" strokeWidth={2.4} />
      ))}
    </Svg>
  );
});
