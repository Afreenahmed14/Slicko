import type { ColourVariant, ProductDetails, SizeStock } from '../../types/productDetails';

export const LOW_STOCK = 5;

export const colourStock = (c: ColourVariant): number => (c.sizes ? c.sizes.reduce((n, s) => n + Math.max(0, s.stock), 0) : c.stock ?? 1);

/** Sizes to show for the current colour (colour-specific stock wins over product-level). */
export const sizesFor = (p: ProductDetails, c?: ColourVariant | null): SizeStock[] => (c?.sizes?.length ? c.sizes : p.sizes ?? []);

/** Units available for a selection; `null` when unknown/unlimited-by-data (treated as purchasable). */
export function unitsFor(p: ProductDetails, c: ColourVariant | null | undefined, size: string | null): number | null {
  const sizes = sizesFor(p, c);
  if (sizes.length) return size ? sizes.find((s) => s.size === size)?.stock ?? 0 : null;
  if (c && typeof c.stock === 'number') return c.stock;
  return typeof p.stock === 'number' ? p.stock : null;
}

export type Validation = { ok: true } | { ok: false; reason: 'colour' | 'size' | 'out_of_stock' | 'unavailable'; message: string };

export function validateSelection(p: ProductDetails, c: ColourVariant | null | undefined, size: string | null): Validation {
  if (p.availability === 'unavailable') return { ok: false, reason: 'unavailable', message: 'This product is currently unavailable.' };
  if (p.colours?.length && !c) return { ok: false, reason: 'colour', message: 'Please select a colour.' };
  if (sizesFor(p, c).length && !size) return { ok: false, reason: 'size', message: 'Please select a size.' };
  const units = unitsFor(p, c, size);
  if (p.availability === 'out_of_stock' || units === 0) return { ok: false, reason: 'out_of_stock', message: 'This option is out of stock.' };
  return { ok: true };
}

/** Parses "4999" style discount: percent from mrp when the backend didn't send one. */
export const discountOf = (price: number, mrp?: number, pct?: number) => (pct && pct > 0 ? Math.round(pct) : mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
