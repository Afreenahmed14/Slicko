import React from 'react';
import ProductCard from '../ProductCard';
import { SectionHead, Skeleton, SectionError } from './Parts';
import { Reveal } from '../../hooks/motion';
import { useApi } from '../../api/useApi';

// Reusable: heading + responsive grid of ProductCards from any product loader.
export default function ProductRow({ id, title, sub, to, fetcher, limit = 6, cols = 6, rows = 1, enabled = true }) {
  const { data, loading, error, reload } = useApi(id, fetcher, { enabled });
  if (!enabled) return null;
  return (
    <section className="wrap sec" aria-labelledby={id}>
      <SectionHead title={title} sub={sub} to={to} />
      {loading ? <Skeleton n={limit} h={280} cols={`c${cols}`} />
        : error && !data?.length ? <SectionError what={title.toLowerCase()} onRetry={reload} />
        : !data?.length ? null
        : <div className={`pgrid c${cols}`}>{data.slice(0, limit * rows).map((p, i) => <Reveal key={p.id} delay={(i % cols) * 60}><ProductCard p={p} compact /></Reveal>)}</div>}
    </section>
  );
}
