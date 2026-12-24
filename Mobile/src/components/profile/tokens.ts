import { brand } from '../../theme/colors';

/**
 * Profile-only brand tints from the SLICKO colour spec. They are not in the locked `brand` object in
 * theme/colors.ts, so they live here instead of changing that file.
 */
export const softPink = '#FFE5F0';
export const lavender = '#EEE7FF';

/** Premium Orange gradient (135deg, Orange → Yellow): selected icons and highlights. */
export const premiumOrange = { colors: [brand.orange, brand.yellow] as const, start: { x: 0, y: 0 }, end: { x: 1, y: 1 } };
