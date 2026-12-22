import { useCallback, useEffect, useState } from 'react';

import { getSimilarProducts } from '../services/productDetails';
import type { Product } from '../types/home';

const cache = new Map<string, Promise<Product[]>>();

/** Related products for one product. Cached per product so the thumbnail strip and the grid share one request. */
export function useSimilarProducts(productId: string, category?: string) {
  const [s, setS] = useState<{ status: 'loading' | 'ready' | 'error'; items: Product[] }>({ status: 'loading', items: [] });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setS((p) => ({ ...p, status: 'loading' }));
    let req = attempt === 0 ? cache.get(productId) : undefined;
    if (!req) {
      req = getSimilarProducts(productId, category);
      cache.set(productId, req);
      req.catch(() => cache.delete(productId));
    }
    req.then((items) => live && setS({ status: 'ready', items: items.filter((p) => p.id !== productId) })).catch(() => live && setS({ status: 'error', items: [] }));
    return () => {
      live = false;
    };
  }, [productId, category, attempt]);
  return { ...s, retry: useCallback(() => setAttempt((a) => a + 1), []) };
}
