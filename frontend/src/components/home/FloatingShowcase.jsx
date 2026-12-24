import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { usePrefersReduced, Reveal } from '../../hooks/motion';
import { money } from '../ProductCard';
import { GradBtn } from './Parts';

// Immersive showcase built from the backend best-sellers feed (same cache key as the Top Selling row).
export default function FloatingShowcase() {
  const { data } = useApi('top-selling', home.bestSellers);
  const reduced = usePrefersReduced();
  const stage = useRef(null); const raf = useRef(0);
  const items = (data || []).filter(p => p.image);
  if (items.length < 1) return null;
  const [hero, ...others] = items; const sats = others.slice(0, 6);
  const onMove = e => {
    if (reduced || e.pointerType !== 'mouse') return;
    const x = e.clientX, y = e.clientY; cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => { const el = stage.current; if (!el) return; const b = el.getBoundingClientRect();
      el.style.setProperty('--mx', (((x - b.left) / b.width - 0.5) * 2).toFixed(3)); el.style.setProperty('--my', (((y - b.top) / b.height - 0.5) * 2).toFixed(3)); });
  };
  const onLeave = () => { stage.current?.style.setProperty('--mx', 0); stage.current?.style.setProperty('--my', 0); };
  return (
    <section className="float-sec" aria-label="Featured product showcase">
      <div className="wrap float-grid">
        <Reveal className="float-copy">
          <small className="kicker">Spotlight</small>
          <h2>The pieces everyone <span className="grad-text">is talking about</span></h2>
          <p>Our best-selling styles, in the spotlight. Tap any product to explore details, sizes and offers.</p>
          <GradBtn to="/new-arrivals">Shop best sellers</GradBtn>
        </Reveal>
        <div className="orbit" ref={stage} onPointerMove={onMove} onPointerLeave={onLeave}>
          <i className="ring r1" /><i className="ring r2" /><i className="ring r3" />
          <div className="orbit-core"><Link to={`/product/${hero.id}`} className="core-card" aria-label={hero.title}>
            <img src={hero.image} alt={hero.title} loading="lazy" decoding="async" /><i className="sheen" />
            <span className="core-info"><b>{hero.title}</b><em>{money(hero.price)}</em></span></Link></div>
          {sats.map((p, i) => (
            <div className="arm" key={p.id} style={{ '--a': `${(360 / sats.length) * i}deg`, '--r': `${[150, 205, 255][i % 3]}px`, '--s': `${[1, .86, .74][i % 3]}`, '--dur': `${[46, 60, 74][i % 3]}s` }}>
              <Link to={`/product/${p.id}`} className="sat" aria-label={p.title}><img src={p.image} alt={p.title} loading="lazy" decoding="async" /><span>{money(p.price)}</span></Link>
            </div>))}
        </div>
        <div className="orbit-list">{[hero, ...others.slice(0, 3)].map((p, i) => <Link key={p.id} to={`/product/${p.id}`} className={`ol-item ${i === 0 ? 'first' : ''}`}><img src={p.image} alt={p.title} loading="lazy" decoding="async" /><span>{p.title}<b>{money(p.price)}</b></span></Link>)}</div>
      </div>
    </section>
  );
}
