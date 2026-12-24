import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { usePrefersReduced } from '../../hooks/motion';
import { IMG } from '../../images';
import { money } from '../ProductCard';
import { SafeImg } from './Parts';

// Brand photography used ONLY to pad the carousel up to three slides when the API returns fewer hero campaigns.
const FALLBACK = [
  { id: 'f1', title: 'STYLE THAT MOVES WITH YOU.', description: 'Discover the latest trends, iconic collections and styles made for every you.', image: IMG.fashion2, ctaText: 'SHOP NOW', ctaLink: '/new-arrivals', eyebrow: 'New Season' },
  { id: 'f2', title: 'THE FESTIVE EDIT.', description: 'Statement pieces and rich colour for every celebration on your calendar.', image: IMG.fashion3, ctaText: 'SHOP NOW', ctaLink: '/new-arrivals', eyebrow: 'Festive' },
  { id: 'f3', title: 'STREET READY. EVERY DAY.', description: 'Footwear, layers and accessories that keep up with your pace.', image: IMG.fashion, ctaText: 'SHOP NOW', ctaLink: '/new-arrivals', eyebrow: 'Street Style' },
];
const MS = 6500;
const Words = ({ text }) => text.split(' ').map((w, i) => <span className="w" key={i} style={{ '--i': i }}><span>{w}&nbsp;</span></span>);

export default function HeroCampaign() {
  const { data, loading } = useApi('campaigns', home.campaigns);
  const trending = useApi('trending', home.trending);
  const reduced = usePrefersReduced();
  const [idx, setIdx] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [paused, setPaused] = useState(false);
  const root = useRef(null); const raf = useRef(0); const down = useRef(null);

  const slides = useMemo(() => {
    const real = (data || []).filter(c => c.placement === 'hero' && c.image);
    return real.length >= 3 ? real : [...real, ...FALLBACK.slice(0, 3 - real.length)];
  }, [data]);
  const floats = (trending.data || []).filter(p => p.image).slice(0, 3);

  const go = useCallback(n => setIdx(i => { const t = (n + slides.length) % slides.length; setPrev(i); return t; }), [slides.length]);
  useEffect(() => { if (idx >= slides.length) setIdx(0); }, [slides.length, idx]);

  const onMove = e => {
    if (reduced || e.pointerType !== 'mouse' || !root.current) return;
    const x = e.clientX, y = e.clientY; cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const b = root.current.getBoundingClientRect();
      root.current.style.setProperty('--px', (((x - b.left) / b.width - 0.5) * 2).toFixed(3));
      root.current.style.setProperty('--py', (((y - b.top) / b.height - 0.5) * 2).toFixed(3));
    });
  };
  const onDown = e => { down.current = e.clientX; };
  const onUp = e => { if (down.current == null) return; const dx = e.clientX - down.current; down.current = null; if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1)); };

  if (loading && !data) return <section className="hero hero-skel" aria-hidden="true"><div className="skel" /></section>;

  return (
    <section ref={root} className={`hero ${paused ? 'paused' : ''}`} aria-roledescription="carousel" aria-label="Campaigns"
      onPointerMove={onMove} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { down.current = null; }}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="hero-lights" aria-hidden="true"><i className="l1" /><i className="l2" /><i className="l3" /><i className="l4" /></div>
      {slides.map((c, i) => (
        <article key={c.id} className={`slide ${i === idx ? 'on' : ''} ${i === prev ? 'out' : ''}`} aria-hidden={i !== idx} aria-label={`${i + 1} of ${slides.length}`}>
          <div className="slide-bg" aria-hidden="true"><img src={c.image} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" /></div>
          <div className="wrap slide-in">
            <div className="slide-copy">
              {c.eyebrow && <span className="eyebrow">{c.eyebrow}</span>}
              <h1 aria-label={c.title}>{i === idx ? <Words text={c.title} /> : c.title}</h1>
              {c.description && <p>{c.description}</p>}
              <div className="cta-row">
                <HeroLink to={c.ctaLink} className="btn btn-primary btn-shine lg" tab={i === idx}>{c.ctaText || 'SHOP NOW'}</HeroLink>
                <HeroLink to="/#collections" className="btn btn-glass lg" tab={i === idx}>EXPLORE COLLECTIONS</HeroLink>
              </div>
              {c.badge && <span className="hero-badge">{c.badge}</span>}
            </div>
            <div className="slide-model">
              <div className="model-ring" aria-hidden="true" />
              <picture>{c.mobileImage && <source media="(max-width:700px)" srcSet={c.mobileImage} />}
                <img className="model" src={c.image} alt={c.title} fetchpriority={i === 0 ? 'high' : 'low'} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" /></picture>
            </div>
          </div>
        </article>
      ))}
      <div className="hero-floats" aria-hidden={floats.length === 0}>
        {floats.map((p, i) => (
          <Link key={p.id} to={`/product/${p.id}`} className={`fcard f${i + 1}`} tabIndex={-1}>
            <img src={p.image} alt={p.title} loading="lazy" decoding="async" />
            <span><b>{p.title}</b><em>{money(p.price)}</em></span>
          </Link>
        ))}
      </div>
      <div className="hero-ctrl wrap">
        <div className="bars" role="tablist" aria-label="Choose slide">
          {slides.map((c, i) => (
            <button key={c.id} role="tab" aria-selected={i === idx} aria-label={`Slide ${i + 1}`} className={`bar ${i === idx ? 'on' : ''} ${i < idx ? 'done' : ''}`} onClick={() => go(i)}>
              <i key={i === idx ? `a${idx}` : 'x'} onAnimationEnd={i === idx ? () => go(idx + 1) : undefined} />
            </button>
          ))}
        </div>
        <div className="hero-arrows"><button aria-label="Previous slide" onClick={() => go(idx - 1)}><ChevronLeft size={18} /></button><button aria-label="Next slide" onClick={() => go(idx + 1)}><ChevronRight size={18} /></button></div>
      </div>
    </section>
  );
}
function HeroLink({ to, tab, children, ...rest }) {
  return /^https?:/.test(to) ? <a href={to} tabIndex={tab ? 0 : -1} {...rest}>{children}</a> : <Link to={to || '/new-arrivals'} tabIndex={tab ? 0 : -1} {...rest}>{children}</Link>;
}
