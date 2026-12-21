import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { ApiError } from '../services/apiClient';

/** Pull-to-refresh bumps this number; every section refetches. */
export const RefreshContext = createContext(0);

type State<T> = { status: 'loading' | 'success' | 'error'; data: T | null; error: ApiError | null };

export function useRemote<T>(fetcher: () => Promise<T>) {
  const refresh = useContext(RefreshContext);
  const [attempt, setAttempt] = useState(0);
  const [s, setS] = useState<State<T>>({ status: 'loading', data: null, error: null });

  useEffect(() => {
    let live = true;
    setS((p) => ({ ...p, status: p.data ? 'success' : 'loading' })); // keep old data visible while refreshing
    fetcher()
      .then((data) => live && setS({ status: 'success', data, error: null }))
      .catch((e) => live && setS((p) => ({ status: 'error', data: p.data, error: e instanceof ApiError ? e : new ApiError('NETWORK', 'Failed') })));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { ...s, retry };
}
