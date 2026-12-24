import { useCallback, useRef, useState } from 'react';

import { bounceCart } from '../store/cartUi';
import { cartActions, getCartState } from './useCart';
import type { LineChoice, LineView } from '../types/vibes';

export type ComboAddResult = { added: string[]; failed: { id: string; name: string; message: string }[] };

const sig = (c?: LineChoice) => `${c?.colourId ?? ''}|${c?.size ?? ''}`;

/**
 * Adds the selected outfit pieces through the EXISTING cart (`cartActions.add` → POST /cart/items).
 * No second cart. Guards: one run at a time (no double submit), pieces already added with the same
 * variant are skipped (no duplicates on retry), and a failure on one piece never blocks the others.
 */
export function useComboCart() {
  const running = useRef(false);
  const [adding, setAdding] = useState(false);
  const [inCart, setInCart] = useState<Record<string, string>>({}); // productId → variant signature

  const isInCart = useCallback((id: string, choice?: LineChoice) => inCart[id] === sig(choice), [inCart]);

  const addSelected = useCallback(async (views: LineView[], choices: Record<string, LineChoice>): Promise<ComboAddResult | null> => {
    if (running.current) return null;
    const todo = views.filter((v) => inCart[v.id] !== sig(choices[v.id]));
    if (!todo.length) return { added: [], failed: [] };
    running.current = true;
    setAdding(true);
    const added: string[] = [];
    const failed: ComboAddResult['failed'] = [];
    try {
      for (const v of todo) {
        const choice = choices[v.id];
        const p = v.line.product;
        const ok = await cartActions.add({
          productId: p.id, quantity: 1, size: choice?.size ?? undefined, color: v.colour?.name,
          snapshot: { name: p.name, price: v.price, currency: p.currency, imageUrl: v.line.details?.images?.[0] ?? p.imageUrl ?? null, imageKey: p.imageKey },
        });
        if (ok) {
          added.push(v.id);
          setInCart((m) => ({ ...m, [v.id]: sig(choice) }));
        } else {
          failed.push({ id: v.id, name: p.name, message: getCartState().actionError ?? 'Couldn’t add this item.' });
          cartActions.dismissError();
        }
      }
      if (added.length) bounceCart();
      return { added, failed };
    } finally {
      running.current = false;
      setAdding(false);
    }
  }, [inCart]);

  return { adding, addSelected, isInCart };
}
