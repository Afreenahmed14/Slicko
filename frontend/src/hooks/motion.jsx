import React, { useEffect, useRef, useState, useCallback } from 'react';

export const reducedQuery = '(prefers-reduced-motion: reduce)';
export function usePrefersReduced() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(reducedQuery).matches);
  useEffect(() => {
    const m = window.matchMedia?.(reducedQuery); if (!m) return undefined;
    const f = () => setR(m.matches); m.addEventListener?.('change', f);
    return () => m.removeEventListener?.('change', f);
  }, []);
  return r;
}

// One shared IntersectionObserver for every reveal on the page.
let io; const cbs = new WeakMap();
function observe(el, fn) {
  if (typeof IntersectionObserver === 'undefined') { fn(true); return () => {}; }
  io ||= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cbs.get(e.target)?.(true); io.unobserve(e.target); cbs.delete(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  cbs.set(el, fn); io.observe(el);
  return () => { io.unobserve(el); cbs.delete(el); };
}
export function useInView() {
  const ref = useRef(null); const [seen, setSeen] = useState(false);
  useEffect(() => { const el = ref.current; return el ? observe(el, setSeen) : undefined; }, []);
  return [ref, seen];
}

// Fade-up / mask reveal wrapper. `delay` (ms) staggers siblings.
export function Reveal({ as: Tag = 'div', variant = 'up', delay = 0, className = '', style, children, ...rest }) {
  const [ref, seen] = useInView();
  return <Tag ref={ref} className={`rv rv-${variant} ${seen ? 'in' : ''} ${className}`} style={{ '--d': `${delay}ms`, ...style }} {...rest}>{children}</Tag>;
}

// Cursor tilt for mouse pointers only; touch & reduced-motion get none. Writes CSS vars (no React re-renders).
export function useTilt(max = 8) {
  const reduced = usePrefersReduced();
  const raf = useRef(0);
  const onPointerMove = useCallback(e => {
    if (reduced || e.pointerType !== 'mouse') return;
    const el = e.currentTarget, x = e.clientX, y = e.clientY;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const b = el.getBoundingClientRect(); const px = (x - b.left) / b.width - 0.5, py = (y - b.top) / b.height - 0.5;
      el.style.setProperty('--ry', `${(px * max * 2).toFixed(2)}deg`); el.style.setProperty('--rx', `${(-py * max * 2).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(0)}%`); el.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(0)}%`);
    });
  }, [reduced, max]);
  const onPointerLeave = useCallback(e => { cancelAnimationFrame(raf.current); e.currentTarget.style.setProperty('--ry', '0deg'); e.currentTarget.style.setProperty('--rx', '0deg'); }, []);
  return { onPointerMove, onPointerLeave };
}

// Sets --sy (-1..1) on the element while it is on screen — drives scroll parallax with transforms only.
export function useScrollParallax() {
  const ref = useRef(null); const reduced = usePrefersReduced();
  useEffect(() => {
    const el = ref.current; if (!el || reduced || typeof IntersectionObserver === 'undefined') return undefined;
    let on = false, raf = 0;
    const tick = () => { raf = 0; const b = el.getBoundingClientRect(); const c = (b.top + b.height / 2) / window.innerHeight - 0.5; el.style.setProperty('--sy', Math.max(-1, Math.min(1, c * 2)).toFixed(3)); };
    const onScroll = () => { if (on && !raf) raf = requestAnimationFrame(tick); };
    const o = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) tick(); });
    o.observe(el); window.addEventListener('scroll', onScroll, { passive: true });
    return () => { o.disconnect(); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [reduced]);
  return ref;
}

// Horizontal scroller helpers (scroll-snap + arrow buttons).
export function useScroller() {
  const ref = useRef(null);
  const by = useCallback(dir => { const el = ref.current; if (!el) return; el.scrollBy({ left: dir * Math.max(240, el.clientWidth * 0.8), behavior: 'smooth' }); }, []);
  return [ref, by];
}
