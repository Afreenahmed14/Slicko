import { useEffect, useState } from 'react';

/** Live countdown to an ISO timestamp (real backend date). Returns remaining ms (0 when finished). */
export function useCountdown(targetIso: string) {
  const target = new Date(targetIso).getTime();
  const [left, setLeft] = useState(() => Math.max(0, target - Date.now()));
  useEffect(() => {
    setLeft(Math.max(0, target - Date.now()));
    const t = setInterval(() => {
      const l = Math.max(0, target - Date.now());
      setLeft(l);
      if (l === 0) clearInterval(t);
    }, 1000);
    return () => clearInterval(t);
  }, [target]);
  const s = Math.floor(left / 1000);
  return { done: left === 0 && !Number.isNaN(target), days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}
