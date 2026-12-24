import React from 'react';
import { Link } from 'react-router-dom';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { SectionHead, Skeleton, SafeImg } from './Parts';

export default function PopularBrands() {
  const { data, loading } = useApi('brands', home.brands);
  if (loading) return <section id="brands" className="wrap sec"><Skeleton n={7} h={72} cols="c7" /></section>;
  if (!data?.length) return null;
  const loop = data.length >= 5; // marquee only when there are enough logos to fill the track
  const tiles = (copy = 0) => data.map(b => <Link key={`${copy}-${b.id}`} to={b.link} className="brand-tile" aria-label={b.name} tabIndex={copy ? -1 : 0} aria-hidden={copy ? true : undefined}><SafeImg src={b.logo} alt={b.name} loading="lazy" /></Link>);
  return (
    <section id="brands" className="wrap sec" aria-labelledby="brands-h">
      <SectionHead kicker="Partners" title="Popular Brands" sub="Top fashion, beauty & lifestyle brands at SLICKO" to="/new-arrivals" label="View All Brands" />
      <div className={`marquee ${loop ? 'loop' : ''}`}><div className="track">{tiles(0)}{loop && tiles(1)}</div></div>
    </section>
  );
}
