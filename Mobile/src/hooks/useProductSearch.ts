import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError } from '../services/apiClient';
import { searchProducts } from '../services/search';
import type { ProductSummary, SearchSort } from '../types/product';

type Status = 'idle' | 'loading' | 'success' | 'error';
type Params = { q: string; category: string | null; sort: SearchSort; collection?: string | null };

/** Paginated search with cancellation, retry and load-more. */
export function useProductSearch({ q, category, sort, collection = null }: Params) {
  const [items, setItems] = useState<ProductSummary[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<ApiError | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const pageRef = useRef(1);
  const ctrl = useRef<AbortController | null>(null);

  const enabled = q.trim().length >= 2 || category !== null || !!collection;

  const load = useCallback(
    async (page: number) => {
      ctrl.current?.abort();
      const c = new AbortController();
      ctrl.current = c;
      if (page === 1) setStatus('loading');
      else setLoadingMore(true);
      setError(null);
      try {
        const res = await searchProducts({ q: q.trim(), category, collection, sort, page, signal: c.signal });
        if (c.signal.aborted) return;
        pageRef.current = page;
        setItems((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
        setHasMore(res.hasMore);
        setStatus('success');
      } catch (e) {
        if (c.signal.aborted) return;
        setError(e instanceof ApiError ? e : new ApiError('NETWORK', 'Something went wrong'));
        setStatus('error');
      } finally {
        if (!c.signal.aborted) setLoadingMore(false);
      }
    },
    [q, category, sort, collection],
  );

  useEffect(() => {
    if (!enabled) {
      ctrl.current?.abort();
      setItems([]);
      setStatus('idle');
      return;
    }
    load(1);
    return () => ctrl.current?.abort();
  }, [enabled, load]);

  return {
    items,
    status: enabled ? status : ('idle' as Status),
    error,
    hasMore,
    loadingMore,
    retry: () => load(status === 'error' && items.length > 0 ? pageRef.current + 1 : 1),
    loadMore: () => {
      if (hasMore && !loadingMore && status === 'success') load(pageRef.current + 1);
    },
  };
}
