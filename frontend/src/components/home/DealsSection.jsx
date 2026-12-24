import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { Reveal, useScroller, useScrollParallax } from '../../hooks/motion';
import ShowCard from './ShowCard';
import { SectionHead, Skeleton, GradBtn, SafeImg, Arrows, SectionError } from './Parts';

const pad = n => String(n).padStart(2, '0');
// Countdown is rendered ONLY for an offer with a valid future end timestamp from the backend.
function Countdown({ endsAt, onEnd }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.max(0, endsAt - now);
  useEffect(() => { if (left === 0) onEnd?.(); }, [left]); // eslint-disable-line
  const d = Math.floor(left / 864e5), h = Math.floor(left / 3.6e6) % 24, m = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60;
  return <div className="cd" role="timer" aria-label="Time remaining">Ends in {d > 0 && <><b>{pad(d)}d</b>:</>}<b>{pad(h)}</b>:<b>{pad(m)}</b>:<b>{pad(s)}</b></div>;
}
const priced = (p, o) => (o.discount && !p.discount ? { ...p, discount: o.discount, originalPrice: p.price, price: Math.round(p.price * (100 - o.discount)) / 100 } : p);

export default function DealsSection() {
  const { data, loading, error, reload } = useApi('offers', home.offers);
  const [ref, by] = useScroller();
  const par = useScrollParallax();
  const items = useMemo(() => {
    const seen = new Set(), out = [];
    (data || []).forEach(o => o.products.forEach(p => { if (!seen.has(p.id)) { seen.add(p.id); out.push(priced(p, o)); } }));
    return out;
  }, [data]);
  if (loading) return <section className="wrap sec"><Skeleton n={1} h={260} /><Skeleton n={5} h={420} cols="c5" /></section>;
  if (error && !data?.length) return <SectionError what="offers" onRetry={reload} />;
  if (!data?.length) return null;
  const top = data[0], rest = data.slice(1, 4), maxOff = Math.max(...data.map(o => o.discount || 0));
  const timed = data.find(o => o.endsAt && o.endsAt > Date.now());
  return (
    <section className="deals" aria-label="Best deals and offers">
      <div className="wrap">
        <SectionHead kicker="Limited time" title="Best Deals & Offers" sub="Offers that won’t last" to="/deals" />
        <Reveal variant="mask"><div ref={par} className="deal-hero">
          <div className="deal-copy">
            <span className="eyebrow">{top.name}</span>
            <h3>{top.discount ? <>Flat <span className="grad-text">{top.discount}%</span> Off</> : top.name}</h3>
            {top.description && <p>{top.description}</p>}
            {timed && <Countdown endsAt={timed.endsAt} onEnd={reload} />}
            <GradBtn to={top.ctaLink} className="btn-animated lg">Shop the Deals</GradBtn>
          </div>
          <div className="deal-img"><SafeImg src={top.image} alt={top.name} loading="lazy" /></div>
          {maxOff > 0 && <div className="burst"><span>UP TO {maxOff}% OFF</span></div>}
        </div></Reveal>
        {rest.length > 0 && <div className="deal-mini">{rest.map((o, i) => (
          <Reveal key={o.id} delay={i * 80}><Link to={o.ctaLink} className="deal-tile">
            <SafeImg src={o.image} alt={o.name} loading="lazy" /><span className="deal-tile-t"><b>{o.name}</b>{o.discount > 0 && <em>{o.discount}% OFF</em>}</span>
          </Link></Reveal>))}</div>}
      </div>
      {items.length > 0 && <>
        <div className="wrap deal-row-head"><h3>Deal picks</h3><Arrows onPrev={() => by(-1)} onNext={() => by(1)} /></div>
        <div className="hscroll trend-row" ref={ref} tabIndex={0} aria-label="Offer products">{items.map(p => <div className="trend-slot" key={p.id}><ShowCard p={p} /></div>)}</div>
      </>}
    </section>
  );
}
