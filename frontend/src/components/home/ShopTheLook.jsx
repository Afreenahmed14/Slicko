import React from 'react';
import { Link } from 'react-router-dom';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { SectionHead, SafeImg, Skeleton } from './Parts';

export default function ShopTheLook() {
  const { data, loading } = useApi('campaigns', home.campaigns);
  if (loading) return <section className="wrap sec"><Skeleton n={3} h={220} cols="c3" /></section>;
  const looks = (data || []).filter(c => c.placement === 'shop-the-look').slice(0, 3);
  if (!looks.length) return null;
  return (
    <section className="wrap sec" aria-labelledby="look-h">
      <SectionHead title="Shop the Look" sub="Curated outfits for every occasion" to="/new-arrivals" />
      <div className="looks">{looks.map(l => (
        <Link key={l.id} to={l.ctaLink} className="look">
          <SafeImg src={l.image} alt={l.title} loading="lazy" />
          <div className="look-copy"><h3>{l.title}</h3>{l.description && <p>{l.description}</p>}<span className="btn btn-primary sm">{l.ctaText || 'Explore Looks'} →</span></div>
        </Link>))}</div>
    </section>
  );
}
