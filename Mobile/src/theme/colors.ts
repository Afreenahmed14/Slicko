/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  OFFICIAL SLICKO BRAND COLOURS — LOCKED. Do not edit, add to, or substitute.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const brand = {
  navy: '#080F2B',
  pink: '#C90062',
  orange: '#FF5A00',
  blue: '#087BFA',
  purple: '#6425D9',
  gradientPink: '#F50076',
  yellow: '#FFB900',
} as const;

/** Champagne studio backdrop behind product photography (product cards on Home / Explore). Same in light and dark. */
export const studioBackdrop = { start: '#E9DFD1', end: '#D8C9B8' } as const;

/** Official brand gradient. Order is fixed: Blue → Purple → Pink → Orange → Yellow. */
export const brandGradient = [
  brand.blue,
  brand.purple,
  brand.gradientPink,
  brand.orange,
  brand.yellow,
] as const;

export const brandGradientLocations = [0, 0.25, 0.5, 0.75, 1] as const;

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  UI NEUTRALS — NOT official logo colours.
 *  Supporting surfaces, borders and muted text, derived from the Navy (#080F2B)
 *  family (cool, slightly blue greys) with a warm ivory for luxury surfaces.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export type ColorTokens = {
  scheme: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceMuted: string;
  /** Floating tab-bar pill. */
  pill: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  /** Dominant UI accent (active states, links, primary buttons). */
  accent: string;
  onAccent: string;
  /** Secondary highlight for promos / badges. */
  highlight: string;
  overlay: string;
  shadow: string;
  glass: string;
  glassBorder: string;
  /** Home canvas: soft ivory→pink-tinted background (UI neutral). */
  canvasTop: string;
  canvasBottom: string;
  /** Translucent white/navy card surface used on the tinted canvas. */
  card: string;
  /** Deep burgundy derived from Navy + Pink for campaign overlays (UI neutral). */
  burgundy: string;
};

export const lightColors: ColorTokens = {
  scheme: 'light',
  background: '#FFFFFF', // matches the supplied logo artwork background
  surface: '#FFFFFF',
  surfaceMuted: '#F6F3EE',
  pill: '#FBF8F2', // ivory
  border: '#ECE7DF',
  textPrimary: brand.navy,
  textSecondary: '#5B6075',
  textMuted: '#7C8296',
  accent: brand.pink,
  onAccent: '#FFFFFF',
  highlight: brand.orange,
  overlay: 'rgba(8,15,43,0.55)',
  shadow: brand.navy,
  glass: 'rgba(246,243,238,0.72)',
  glassBorder: 'rgba(8,15,43,0.08)',
  canvasTop: '#FDF0F5',
  canvasBottom: '#FBF3F8',
  card: 'rgba(255,255,255,0.78)',
  burgundy: '#4A0B2E',
};

export const darkColors: ColorTokens = {
  scheme: 'dark',
  background: brand.navy,
  surface: '#101839',
  surfaceMuted: '#18224A',
  pill: '#141D42',
  border: '#242F5E',
  textPrimary: '#F5F6FA',
  textSecondary: '#B4B9CC',
  textMuted: '#8A90A8',
  // Pink #C90062 is low-contrast on navy, so dark mode uses the official gradient pink.
  accent: brand.gradientPink,
  onAccent: '#FFFFFF',
  highlight: brand.orange,
  overlay: 'rgba(0,0,0,0.6)',
  shadow: '#000000',
  glass: 'rgba(24,34,74,0.62)',
  glassBorder: 'rgba(255,255,255,0.10)',
  canvasTop: '#0B1233',
  canvasBottom: '#080F2B',
  card: 'rgba(24,34,74,0.7)',
  burgundy: '#3A0724',
};

/**
 * Legacy export used by the opening/welcome screens. `brand` now holds the
 * official palette (the earlier "sampled" values were replaced).
 */
export const colors = {
  background: '#FFFFFF',
  /** Matches the opening video's own backdrop exactly so there is no visible edge. */
  splashBackground: '#FBFBFB',
  textPrimary: brand.navy,
  textSecondary: '#5B6075',
  textMuted: '#7C8296',
  brand,
} as const;
