import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import ProductCard from '../ProductCard';
import { Skeleton } from './Parts';

const pad = n => String(n).padStart(2, '0');
// Countdown derived ONLY from the backend offer's end timestamp.
function Countdown({ endsAt, onEnd }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.max(0, endsAt - now);
  useEffect(() => { if (left === 0) onEnd?.(); }, [left]); // eslint-disable-line
  const h = Math.floor(left / 3.6e6), m = Math.floor(left / 6e4) % 60, s = Math.floor(left / 1e3) % 60;
  return <div className="cd" role="timer" aria-label="Time remaining">Ends in <b>{pad(h)}</b>:<b>{pad(m)}</b>:<b>{pad(s)}</b></div>;
}

export default function BestDeals() {
  const { data, loading, reload } = useApi('offers', home.offers);
  if (loading) return <section className="wrap sec"><Skeleton n={5} h={260} cols="c5" /></section>;
  // The offer that ends soonest and has an expiry drives the timer.
  const offer = data?.find(o => o.endsAt && o.products.length);
  if (!offer) return null;
  const items = offer.products.slice(0, 5).map(p => (offer.discount && !p.discount ? { ...p, discount: offer.discount, originalPrice: p.price, price: Math.round(p.price * (100 - offer.discount)) / 100 } : p));
  return (
    <section className="best" aria-labelledby="best-h">
      <div className="wrap">
        <div className="sec-head"><div><small>Discounts</small><h2 id="best-h">Best Deals Of The Day</h2></div><Countdown endsAt={offer.endsAt} onEnd={reload} /></div>
        <div className="pgrid c5">{items.map(p => <ProductCard key={p.id} p={p} compact />)}</div>
        <p className="center"><Link to="/deals" className="see-more">See More <ArrowRight size={14} /></Link></p>
      </div>
    </section>
  );
}
