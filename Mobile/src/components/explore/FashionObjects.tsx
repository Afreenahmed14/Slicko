import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { brand, brandGradient } from '../../theme/colors';

/**
 * Original vector artwork (no third-party/brand assets). Each object uses only the
 * official SLICKO palette, with gradient shading, a specular highlight and a contact
 * shadow so the perspective/rotation transforms in the opening animation read as 3D.
 * To swap in real 3D renders later, replace these with <Image> PNG/WebP cut-outs
 * (same keys in OBJECT_ART) — the animation code does not care what is rendered.
 */
type P = { size: number };
const vb = '0 0 100 100';
const Shadow = () => <Ellipse cx={50} cy={97} rx={28} ry={3.2} fill="#000" opacity={0.2} />;
const Stops = ({ id, a, b, c }: { id: string; a: string; b: string; c?: string }) =>
  c ? (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <Stop offset="0" stopColor={a} />
      <Stop offset="0.55" stopColor={b} />
      <Stop offset="1" stopColor={c} />
    </LinearGradient>
  ) : (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <Stop offset="0" stopColor={a} />
      <Stop offset="1" stopColor={b} />
    </LinearGradient>
  );

export const Dress = memo(({ size }: P) => (
  <Svg width={size} height={size} viewBox={vb}>
    <Defs>
      <Stops id="dr" a={brand.gradientPink} b={brand.pink} c={brand.purple} />
    </Defs>
    <Shadow />
    <Path d="M40 6 L45 6 L47 24 Q50 28 53 24 L55 6 L60 6 L57 30 C63 46 72 72 80 93 C62 99 38 99 20 93 C28 72 37 46 43 30 Z" fill="url(#dr)" />
    <Path d="M43 33 L57 33 L58 39 L42 39 Z" fill={brand.navy} opacity={0.28} />
    <Path d="M44 40 C40 58 32 76 26 92 C30 93 33 93.5 36 94 C40 76 46 58 47 40 Z" fill="#fff" opacity={0.22} />
    <Path d="M52 40 C56 60 62 78 70 94" stroke="#fff" strokeWidth={0.8} opacity={0.25} fill="none" />
    <Path d="M60 40 C66 60 72 78 77 93" stroke="#fff" strokeWidth={0.8} opacity={0.2} fill="none" />
  </Svg>
));

export const Hoodie = memo(({ size }: P) => (
  <Svg width={size} height={size} viewBox={vb}>
    <Defs>
      <Stops id="hd" a={brand.blue} b={brand.purple} />
      <Stops id="hd2" a={brand.purple} b={brand.navy} />
    </Defs>
    <Shadow />
    <Path d="M32 34 L68 34 L72 92 L28 92 Z" fill="url(#hd)" />
    <Path d="M32 34 L14 70 L24 77 L37 52 Z" fill="url(#hd2)" />
    <Path d="M68 34 L86 70 L76 77 L63 52 Z" fill="url(#hd2)" />
    <Path d="M33 37 C27 8 73 8 67 37 C60 28 40 28 33 37 Z" fill="url(#hd2)" />
    <Ellipse cx={50} cy={27} rx={11} ry={8} fill={brand.navy} opacity={0.55} />
    <Path d="M38 68 L62 68 L66 84 L34 84 Z" fill={brand.navy} opacity={0.25} />
    <Line x1={45} y1={38} x2={44} y2={54} stroke={brand.gradientPink} strokeWidth={1.6} strokeLinecap="round" />
    <Line x1={55} y1={38} x2={56} y2={54} stroke={brand.gradientPink} strokeWidth={1.6} strokeLinecap="round" />
    <Rect x={28} y={88} width={44} height={5} rx={2} fill={brand.navy} opacity={0.3} />
    <Path d="M34 38 L30 90 L36 90 L40 40 Z" fill="#fff" opacity={0.2} />
  </Svg>
));

export const Sneaker = memo(({ size }: P) => (
  <Svg width={size} height={size} viewBox={vb}>
    <Defs>
      <Stops id="sk" a={brand.gradientPink} b={brand.orange} />
      <LinearGradient id="sl" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset="1" stopColor="#D9DCE8" /></LinearGradient>
    </Defs>
    <Shadow />
    <Path d="M10 78 C10 70 20 70 30 72 L78 72 C91 72 95 77 92 83 C90 87 12 87 10 78 Z" fill="url(#sl)" />
    <Path d="M12 73 C12 50 18 40 28 38 L36 46 C44 52 52 52 58 48 L66 52 C80 56 91 64 93 74 Z" fill="url(#sk)" />
    <Path d="M70 56 C80 58 90 65 92 73 L74 73 C74 66 72 60 70 56 Z" fill="#fff" opacity={0.28} />
    <Path d="M30 40 L34 48 M38 46 L42 52 M46 49 L50 54" stroke="#fff" strokeWidth={2} strokeLinecap="round" />
    <Path d="M12 73 C12 62 14 54 18 48 L24 52 C22 58 22 66 22 73 Z" fill={brand.navy} opacity={0.4} />
    <Path d="M30 66 C46 60 66 64 84 70" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.85} />
    <Path d="M14 72 L90 72" stroke={brand.navy} strokeWidth={0.8} opacity={0.2} />
  </Svg>
));

export const Handbag = memo(({ size }: P) => (
  <Svg width={size} height={size} viewBox={vb}>
    <Defs>
      <Stops id="bg" a={brand.orange} b={brand.gradientPink} c={brand.pink} />
      <Stops id="bh" a={brand.yellow} b={brand.orange} />
    </Defs>
    <Shadow />
    <Path d="M32 40 C30 6 70 6 68 40" stroke="url(#bh)" strokeWidth={5} fill="none" strokeLinecap="round" />
    <Path d="M14 40 L86 40 L92 88 Q92 94 86 94 L14 94 Q8 94 8 88 Z" fill="url(#bg)" />
    <Path d="M14 40 L86 40 L80 58 Q50 70 20 58 Z" fill={brand.navy} opacity={0.22} />
    <Circle cx={50} cy={62} r={4.6} fill="url(#bh)" />
    <Path d="M16 44 L24 44 L18 90 L12 88 Z" fill="#fff" opacity={0.25} />
  </Svg>
));

export const Sunglasses = memo(({ size }: P) => (
  <Svg width={size} height={size} viewBox={vb}>
    <Defs>
      <LinearGradient id="ln" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={brand.purple} /><Stop offset="0.6" stopColor={brand.navy} /><Stop offset="1" stopColor={brand.navy} /></LinearGradient>
      <Stops id="fr" a={brand.gradientPink} b={brand.orange} />
    </Defs>
    <Ellipse cx={50} cy={78} rx={34} ry={3} fill="#000" opacity={0.18} />
    <G>
      <Path id="lens" d="M8 40 C8 32 14 30 24 30 C36 30 42 34 41 44 C40 54 34 60 24 60 C14 60 8 52 8 40 Z" fill="url(#ln)" stroke="url(#fr)" strokeWidth={2.5} />
      <Path d="M13 38 C14 34 20 33 25 34" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.55} fill="none" />
    </G>
    <G transform="translate(100,0) scale(-1,1)">
      <Path d="M8 40 C8 32 14 30 24 30 C36 30 42 34 41 44 C40 54 34 60 24 60 C14 60 8 52 8 40 Z" fill="url(#ln)" stroke="url(#fr)" strokeWidth={2.5} />
      <Path d="M13 38 C14 34 20 33 25 34" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.55} fill="none" />
    </G>
    <Path d="M41 38 Q50 31 59 38" stroke="url(#fr)" strokeWidth={3} fill="none" strokeLinecap="round" />
    <Path d="M8 36 L1 32 M92 36 L99 32" stroke={brand.navy} strokeWidth={3} strokeLinecap="round" />
  </Svg>
));

export const Watch = memo(({ size }: P) => (
  <Svg width={size} height={size} viewBox={vb}>
    <Defs>
      <Stops id="wg" a={brand.yellow} b={brand.orange} />
      <Stops id="ws" a={brand.purple} b={brand.navy} />
    </Defs>
    <Shadow />
    <Path d="M38 3 H62 L60 30 H40 Z" fill="url(#ws)" />
    <Path d="M40 70 H60 L62 97 H38 Z" fill="url(#ws)" />
    <Circle cx={50} cy={50} r={27} fill="url(#wg)" />
    <Circle cx={50} cy={50} r={22} fill={brand.navy} />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return <Line key={i} x1={50 + Math.sin(a) * 18} y1={50 - Math.cos(a) * 18} x2={50 + Math.sin(a) * 20.5} y2={50 - Math.cos(a) * 20.5} stroke="#fff" strokeWidth={i % 3 === 0 ? 1.6 : 0.9} opacity={0.85} />;
    })}
    <Line x1={50} y1={50} x2={50} y2={36} stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
    <Line x1={50} y1={50} x2={60} y2={54} stroke={brand.gradientPink} strokeWidth={1.8} strokeLinecap="round" />
    <Circle cx={50} cy={50} r={2} fill={brand.gradientPink} />
    <Rect x={77} y={47} width={5} height={6} rx={1.5} fill="url(#wg)" />
    <Path d="M32 38 C36 30 44 26 52 26" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.35} fill="none" />
  </Svg>
));

/** The glowing SLICKO shopping bag shown in Phase 1 — uses the official brand gradient. */
export const ShoppingBagArt = memo(({ size }: P) => (
  <Svg width={size} height={size} viewBox={vb}>
    <Defs>
      <LinearGradient id="sb" x1="0" y1="1" x2="1" y2="0">
        {brandGradient.map((c, i) => (
          <Stop key={c} offset={i / (brandGradient.length - 1)} stopColor={c} />
        ))}
      </LinearGradient>
    </Defs>
    <Path d="M34 36 C34 10 66 10 66 36" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
    <Path d="M16 32 L84 32 L90 90 Q90 96 84 96 L16 96 Q10 96 10 90 Z" fill="url(#sb)" />
    <Path d="M18 36 L28 36 L22 92 L14 90 Z" fill="#fff" opacity={0.28} />
    <Circle cx={36} cy={32} r={3.2} fill="#fff" />
    <Circle cx={64} cy={32} r={3.2} fill="#fff" />
  </Svg>
));

export const Glow = memo(({ size, color = brand.gradientPink }: P & { color?: string }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Defs>
      <RadialGradient id="gl" cx="50%" cy="50%" r="50%">
        <Stop offset="0" stopColor={color} stopOpacity={0.85} />
        <Stop offset="0.45" stopColor={color} stopOpacity={0.28} />
        <Stop offset="1" stopColor={color} stopOpacity={0} />
      </RadialGradient>
    </Defs>
    <Circle cx={50} cy={50} r={50} fill="url(#gl)" />
  </Svg>
));
