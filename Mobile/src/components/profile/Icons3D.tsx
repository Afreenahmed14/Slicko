import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { brand } from '../../theme/colors';

/**
 * Small 3D-style icons for the Profile boxes, drawn with SVG shapes, gradients and highlights in the
 * SLICKO brand colours only (no image files). Each fits a 100×100 box and is meant to pop out of a card.
 */
type P = { size?: number };

const Stops = ({ id, a, b }: { id: string; a: string; b: string }) => (
  <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <Stop offset="0" stopColor={a} />
    <Stop offset="1" stopColor={b} />
  </LinearGradient>
);

/** My Orders: a parcel with tape. */
export function OrdersIcon3D({ size = 64 }: P) {
  const u = useId().replace(/\W/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <Stops id={`${u}o-top`} a={brand.yellow} b={brand.orange} />
        <Stops id={`${u}o-left`} a={brand.orange} b={brand.pink} />
        <Stops id={`${u}o-right`} a={brand.gradientPink} b={brand.orange} />
      </Defs>
      <Ellipse cx="50" cy="93" rx="30" ry="5" fill="#000" opacity={0.18} />
      <Polygon points="14,32 50,50 50,90 14,72" fill={`url(#${u}o-left)`} />
      <Polygon points="50,50 86,32 86,72 50,90" fill={`url(#${u}o-right)`} />
      <Polygon points="50,50 86,32 86,72 50,90" fill="#000" opacity={0.14} />
      <Polygon points="50,14 86,32 50,50 14,32" fill={`url(#${u}o-top)`} />
      <Polygon points="38.5,19.8 74.5,37.8 61.5,44.2 25.5,26.2" fill="#FFFFFF" opacity={0.55} />
      <Polygon points="50,14 62,20 38,32 14,32" fill="#FFFFFF" opacity={0.18} />
      <Path d="M14 32 L50 50 L86 32" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.2} fill="none" />
    </Svg>
  );
}

/** Wishlist: a glossy heart with a thick edge. */
export function WishlistIcon3D({ size = 64 }: P) {
  const u = useId().replace(/\W/g, '');
  const heart = 'M50 84 C20 62 10 46 10 32 C10 18 21 10 32 10 C41 10 47 15 50 21 C53 15 59 10 68 10 C79 10 90 18 90 32 C90 46 80 64 50 84 Z';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <Stops id={`${u}h-front`} a={brand.gradientPink} b={brand.pink} />
        <Stops id={`${u}h-back`} a={brand.pink} b={brand.purple} />
      </Defs>
      <Ellipse cx="50" cy="94" rx="24" ry="4.5" fill="#000" opacity={0.18} />
      <G transform="translate(0 7)">
        <Path d={heart} fill={`url(#${u}h-back)`} />
      </G>
      <Path d={heart} fill={`url(#${u}h-front)`} />
      <Path d="M24 22 C27 17 33 15 38 17" stroke="#FFFFFF" strokeOpacity={0.85} strokeWidth={5} strokeLinecap="round" fill="none" />
      <Circle cx="21" cy="31" r="2.6" fill="#FFFFFF" opacity={0.8} />
      <Path d="M50 21 C53 15 59 10 68 10 C79 10 90 18 90 32 C90 40 87 47 82 54" stroke="#FFFFFF" strokeOpacity={0.18} strokeWidth={2} fill="none" />
    </Svg>
  );
}

/** SLICKO Balance: a wallet with a coin popping out. */
export function BalanceIcon3D({ size = 64 }: P) {
  const u = useId().replace(/\W/g, '');
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <Stops id={`${u}b-wallet`} a={brand.blue} b={brand.purple} />
        <Stops id={`${u}b-flap`} a={brand.purple} b={brand.navy} />
        <Stops id={`${u}b-coin`} a={brand.yellow} b={brand.orange} />
      </Defs>
      <Ellipse cx="50" cy="94" rx="34" ry="4.5" fill="#000" opacity={0.18} />
      <G>
        <Circle cx="64" cy="26" r="17" fill={brand.orange} />
        <Circle cx="64" cy="23" r="17" fill={`url(#${u}b-coin)`} />
        <Circle cx="64" cy="23" r="11" fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={2} />
        <SvgText x="64" y="29" fontSize="15" fontWeight="900" fill="#FFFFFF" textAnchor="middle">₹</SvgText>
      </G>
      <Rect x="8" y="40" width="84" height="48" rx="13" fill={brand.navy} opacity={0.35} transform="translate(0 4)" />
      <Rect x="8" y="38" width="84" height="48" rx="13" fill={`url(#${u}b-wallet)`} />
      <Path d="M21 38 H79 A13 13 0 0 1 92 51 V52 H8 V51 A13 13 0 0 1 21 38 Z" fill="#FFFFFF" opacity={0.2} />
      <Rect x="58" y="54" width="40" height="22" rx="11" fill={`url(#${u}b-flap)`} />
      <Circle cx="70" cy="65" r="4" fill="#FFFFFF" />
      <Circle cx="70" cy="65" r="1.6" fill={brand.purple} />
    </Svg>
  );
}

/** Coupons & Offers: a ticket with a % mark. */
export function OffersIcon3D({ size = 64 }: P) {
  const u = useId().replace(/\W/g, '');
  const ticket = 'M22 26 H78 A10 10 0 0 1 88 36 V42 A8 8 0 0 0 88 58 V64 A10 10 0 0 1 78 74 H22 A10 10 0 0 1 12 64 V58 A8 8 0 0 0 12 42 V36 A10 10 0 0 1 22 26 Z';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <Stops id={`${u}t-front`} a={brand.yellow} b={brand.orange} />
        <Stops id={`${u}t-back`} a={brand.orange} b={brand.pink} />
      </Defs>
      <Ellipse cx="50" cy="94" rx="30" ry="4.5" fill="#000" opacity={0.18} />
      <G rotation={-12} origin="50, 50">
        <G transform="translate(0 8)">
          <Path d={ticket} fill={`url(#${u}t-back)`} />
        </G>
        <Path d={ticket} fill={`url(#${u}t-front)`} />
        <Path d="M22 26 H78 A10 10 0 0 1 88 36 V40 H12 V36 A10 10 0 0 1 22 26 Z" fill="#FFFFFF" opacity={0.28} />
        <Path d="M62 32 V68" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={2} strokeDasharray="3 4" />
        <SvgText x="37" y="58" fontSize="30" fontWeight="900" fill="#FFFFFF" textAnchor="middle">%</SvgText>
        <Circle cx="75" cy="44" r="3" fill="#FFFFFF" opacity={0.9} />
        <Rect x="68" y="52" width="14" height="4" rx="2" fill="#FFFFFF" opacity={0.75} />
        <Rect x="68" y="60" width="9" height="4" rx="2" fill="#FFFFFF" opacity={0.5} />
      </G>
    </Svg>
  );
}
