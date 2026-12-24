import React from 'react';
import { Link } from 'react-router-dom';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { IMG } from '../../images';
import { Reveal, useTilt, useScroller } from '../../hooks/motion';
import { SectionHead, Arrows, SafeImg } from './Parts';

// Fixed category set. Editorial image comes from a matching backend collection when one exists, otherwise brand photography.
const CATS = [['Men', IMG.fashion2], ['Women', IMG.fashion], ['Kids', IMG.fashion3], ['Footwear', IMG.sneakers], ['Accessories', IMG.accessories], ['Beauty', IMG.beauty]];

function Cat({ name, src, i }) {
  const tilt = useTilt(9);
  return (
    <Reveal delay={i * 70} className="cat-slot">
      <Link to={`/new-arrivals?category=${encodeURIComponent(name)}`} className="cat" {...tilt} aria-label={`Shop ${name}`}>
        <div className="cat-3d">
          <SafeImg src={src} alt={name} loading="lazy" width="360" height="460" />
          <span className="cat-t"><b>{name}</b><em>Shop now →</em></span>
        </div>
      </Link>
    </Reveal>
  );
}
export default function CategoryCarousel() {
  const { data } = useApi('collections', home.collections);
  const [ref, by] = useScroller();
  const pick = (name, fb) => (data || []).find(c => (c.name || '').toLowerCase() === name.toLowerCase() && c.image)?.image || fb;
  return (
    <section className="wrap sec" aria-label="Shop by category">
      <SectionHead kicker="Browse" title="Shop by Category" sub="Find your style, your way" right={<Arrows onPrev={() => by(-1)} onNext={() => by(1)} />} />
      <div className="hscroll cats" ref={ref} tabIndex={0} aria-label="Categories">
        {CATS.map(([n, fb], i) => <Cat key={n} name={n} src={pick(n, fb)} i={i} />)}
      </div>
    </section>
  );
}
