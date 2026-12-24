import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { Reveal, useScrollParallax } from '../../hooks/motion';
import { Skeleton, SafeImg, SectionHead } from './Parts';

function Card({ c, i }) {
  const ref = useScrollParallax();
  return (
    <Reveal variant="mask" delay={i * 90} className={`ecard e${i % 4}`}>
      <Link ref={ref} to={`/new-arrivals?category=${encodeURIComponent(c.slug || c.name)}`} aria-label={c.name}>
        <div className="ecard-glow" aria-hidden="true">{c.image && <img src={c.image} alt="" loading="lazy" />}</div>
        <div className="ecard-img"><SafeImg src={c.image} alt={c.name} loading="lazy" /></div>
        <h3>{c.name}</h3>
        <span className="float-cta">Explore <ArrowUpRight size={15} /></span>
      </Link>
    </Reveal>
  );
}
export default function FeaturedCollections() {
  const { data, loading } = useApi('collections', home.collections);
  if (loading) return <section className="wrap sec"><Skeleton n={4} h={320} cols="c4" /></section>;
  if (!data?.length) return null;
  return (
    <section id="collections" className="wrap sec" aria-label="Shop by collection">
      <SectionHead kicker="Curated" title="Shop by Collection" sub="Editorial edits for every mood and moment" />
      <div className="ecards">{data.slice(0, 6).map((c, i) => <Card key={c.id} c={c} i={i} />)}</div>
    </section>
  );
}
