import { useCallback, useEffect, useRef, useState } from 'react';
import { POLL_MS } from '../config';

// Tiny stale-while-revalidate store: cached data renders instantly, then is refetched
// on mount, when the tab regains focus, and on an interval — so newly published
// admin content appears without clearing browser storage.
const cache = new Map();
const missing = new Map(); // name -> message (shown in dev banner)
const subs = new Set();
export const missingEndpoints = () => [...missing.entries()];
export const onMissingChange = fn => { subs.add(fn); return () => subs.delete(fn); };
const note = (key, err) => {
  const had = missing.has(key);
  if (err && (err.status === 404 || err.status === 0)) { missing.set(key, err.message); if (!had) console.warn(`[SLICKO] "${key}" unavailable: ${err.message}`); }
  else missing.delete(key);
  if (had !== missing.has(key)) subs.forEach(f => f());
};

export function useApi(key, fn, { interval = POLL_MS, enabled = true } = {}) {
  const [state, setState] = useState(() => ({ data: cache.get(key), error: null, loading: !cache.has(key) }));
  const fnRef = useRef(fn); fnRef.current = fn;
  const load = useCallback(async () => {
    try {
      const data = await fnRef.current();
      cache.set(key, data); note(key, null);
      setState({ data, error: null, loading: false });
    } catch (error) {
      if (error.name === 'AbortError') return;
      note(key, error);
      setState(s => ({ data: s.data, error, loading: false }));
    }
  }, [key]);
  useEffect(() => {
    if (!enabled) return undefined;
    setState(s => ({ ...s, data: cache.get(key), loading: !cache.has(key) }));
    load();
    const onVis = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', load);
    const t = interval ? setInterval(load, interval) : null;
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('focus', load); if (t) clearInterval(t); };
  }, [key, enabled, interval, load]);
  return { ...state, reload: load };
}
