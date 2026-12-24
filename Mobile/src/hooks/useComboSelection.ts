import { useCallback, useMemo, useState } from 'react';

import { colourStock, sizesFor, validateSelection } from '../components/productDetails/variantUtils';
import type { ColourVariant, ProductDetails } from '../types/productDetails';
import type { ComboLine, LineChoice, LineView } from '../types/vibes';

/** True when nothing of this product can be bought (mirrors Product Details' `allOut`). */
export function isSoldOut(d: ProductDetails): boolean {
  if (d.availability === 'out_of_stock' || d.availability === 'unavailable') return true;
  if (d.colours?.length) return d.colours.every((c) => colourStock(c) <= 0);
  const sizes = d.sizes ?? [];
  if (sizes.length) return sizes.every((s) => s.stock <= 0);
  return d.stock === 0;
}

/** Pre-selects a colour/size only when there is exactly one purchasable option. */
function defaultChoice(d: ProductDetails | null): LineChoice {
  if (!d) return { size: null, colourId: null };
  const inStock = (d.colours ?? []).filter((c) => colourStock(c) > 0);
  const colour = d.colours?.length === 1 ? d.colours[0] : inStock.length === 1 ? inStock[0] : null;
  const sizes = sizesFor(d, colour).filter((s) => s.stock > 0);
  return { colourId: colour?.id ?? null, size: sizes.length === 1 && sizesFor(d, colour).length === 1 ? sizes[0].size : null };
}

function toView(line: ComboLine, choice: LineChoice): LineView {
  const d = line.details;
  const colour: ColourVariant | null = d?.colours?.find((c) => c.id === choice.colourId) ?? null;
  const price = colour?.price ?? d?.price ?? line.product.price;
  const mrpRaw = colour?.mrp ?? d?.mrp;
  const soldOut = !!d && isSoldOut(d);
  return {
    id: line.product.id,
    line,
    colour,
    price,
    mrp: mrpRaw && mrpRaw > price ? mrpRaw : undefined,
    unavailable: line.detailsFailed || soldOut,
    unavailableReason: line.detailsFailed ? 'Couldn’t load availability' : soldOut ? 'Out of stock' : undefined,
  };
}

export type SelectionIssue = { id: string; name: string; reason: 'colour' | 'size' | 'out_of_stock' | 'unavailable'; message: string };

/**
 * Selection state for a reel's outfit. Totals are always DERIVED from the current selection
 * (never stored), so they cannot drift. Unavailable pieces are listed but cannot be selected.
 */
export function useComboSelection(lines: ComboLine[]) {
  const [choices, setChoices] = useState<Record<string, LineChoice>>(() =>
    Object.fromEntries(lines.map((l) => [l.product.id, defaultChoice(l.details)])));
  const [picked, setPicked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(lines.map((l) => [l.product.id, !(l.detailsFailed || (l.details && isSoldOut(l.details)))]))); // all selected by default

  const views = useMemo(() => lines.map((l) => toView(l, choices[l.product.id] ?? { size: null, colourId: null })), [lines, choices]);
  const isSelected = useCallback((id: string) => !!picked[id] && !views.find((v) => v.id === id)?.unavailable, [picked, views]);

  const toggle = useCallback((id: string) => setPicked((p) => ({ ...p, [id]: !p[id] })), []);
  const setSize = useCallback((id: string, size: string) => setChoices((c) => ({ ...c, [id]: { ...c[id], size } })), []);
  const setColour = useCallback((id: string, colourId: string) => {
    setChoices((c) => {
      const line = lines.find((l) => l.product.id === id);
      const colour = line?.details?.colours?.find((x) => x.id === colourId);
      const cur = c[id]?.size ?? null;
      const stillOk = cur && (colour?.sizes?.find((s) => s.size === cur)?.stock ?? 0) > 0;
      return { ...c, [id]: { colourId, size: colour?.sizes ? (stillOk ? cur : null) : cur } };
    });
  }, [lines]);

  const selected = useMemo(() => views.filter((v) => isSelected(v.id)), [views, isSelected]);
  const totals = useMemo(() => ({
    count: selected.length,
    total: selected.reduce((t, v) => t + v.price, 0),
    savings: selected.reduce((t, v) => t + (v.mrp ? v.mrp - v.price : 0), 0),
    unavailable: views.filter((v) => v.unavailable).length,
    currency: lines[0]?.product.currency ?? 'INR',
  }), [selected, views, lines]);

  /** First selected piece that still needs a colour/size, or is out of stock for that choice. */
  const firstIssue = useCallback((): SelectionIssue | null => {
    for (const v of selected) {
      const d = v.line.details;
      if (!d) continue; // dev build without a catalogue: nothing to validate against
      const r = validateSelection(d, v.colour, choices[v.id]?.size ?? null);
      if (!r.ok) return { id: v.id, name: v.line.product.name, reason: r.reason, message: r.message };
    }
    return null;
  }, [selected, choices]);

  return { views, choices, isSelected, toggle, setSize, setColour, selected, totals, firstIssue };
}
