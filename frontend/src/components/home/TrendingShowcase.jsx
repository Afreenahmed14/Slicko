import React, { useCallback, useEffect, useRef, useState } from 'react';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { useScroller } from '../../hooks/motion';
import ShowCard from './ShowCard';
import { SectionHead, Skeleton, Arrows, SectionError } from './Parts';

const HUES = ['var(--blue)', 'var(--purple)', 'var(--magenta)', 'var(--orange)', 'var(--yellow)'];

export default function TrendingShowcase() {
  const { data, loading, error, reload } = useApi('trending', home.trending);
  const [ref, by] = useScroller();
  const [active, setActive] = useState(0);
  const sec = useRef(null); const raf = useRef(0);

  // Active card = the one closest to the scroller's centre (state only changes when the index does).
  const measure = useCallback(() => {
    raf.current = 0; const el = ref.current; if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2; let best = 0, d = Infinity;
    [...el.children].forEach((c, i) => { const dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (dd < d) { d = dd; best = i; } });
    setActive(best);
  }, [ref]);
  const onScroll = () => { if (!raf.current) raf.current = requestAnimationFrame(measure); };
  useEffect(() => { measure(); return () => cancelAnimationFrame(raf.current); }, [data, measure]);
  useEffect(() => { sec.current?.style.setProperty('--glow', HUES[active % HUES.length]); sec.current?.style.setProperty('--gx', `${data?.length > 1 ? 15 + (active / (data.length - 1)) * 70 : 50}%`); }, [active, data]);

  if (loading) return <section className="wrap sec"><Skeleton n={5} h={420} cols="c5" /></section>;
  if (error && !data?.length) return <SectionError what="trending products" onRetry={reload} />;
  if (!data?.length) return null;
  return (
    <section ref={sec} className="trend" aria-label="Trending products">
      <div className="trend-glow" aria-hidden="true" />
      <div className="wrap">
        <SectionHead kicker="Hot right now" title="Trending Now" sub="Most loved styles, picked for you" right={<Arrows onPrev={() => by(-1)} onNext={() => by(1)} />} />
      </div>
      <div className="hscroll trend-row" ref={ref} onScroll={onScroll} tabIndex={0} aria-label="Trending products carousel">
        {data.map((p, i) => <div className="trend-slot" key={p.id}><ShowCard p={p} active={i === active} /></div>)}
      </div>
    </section>
  );
}
