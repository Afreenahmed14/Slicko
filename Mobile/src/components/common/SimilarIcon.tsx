import Svg, { Path, Rect } from 'react-native-svg';

/** "Similar products" icon: a phone-shaped card with a curved bracket on each side (the Myntra look). */
export function SimilarIcon({ size = 22, color = '#080F2B', weight = 'regular' }: { size?: number; color?: string; weight?: 'regular' | 'bold' }) {
  const w = weight === 'bold' ? 2.2 : 1.7;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessibilityElementsHidden importantForAccessibility="no">
      <Rect x={7.5} y={3.5} width={9} height={17} rx={2.4} stroke={color} strokeWidth={w} />
      <Path d="M10.6 6.2h2.8" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <Path d="M4.6 8.2Q2.4 12 4.6 15.8M19.4 8.2Q21.6 12 19.4 15.8" stroke={color} strokeWidth={w} strokeLinecap="round" />
    </Svg>
  );
}
