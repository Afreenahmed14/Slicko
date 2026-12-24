import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import ProductCard from '../../ProductCard';
import { LoadingState } from '../../../pages/shared/CatalogShared';
import { gsap, animateStaggerSection } from '../../../utils/gsapAnimations';

const FILTERS = [
  { key: 'all', label: 'All Curated' },
  { key: "Women's Clothing", label: 'Women' },
  { key: "Men's Clothing", label: 'Men' },
  { key: 'accessories', label: 'Footwear & Luxe' },
];

export default function TrendingSection({ products, loading, error }) {
  const [filter, setFilter] = useState('all');
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  const items = useMemo(() => {
    if (!products?.length) return [];
    if (filter === 'all') return products.slice(0, 8);
    if (filter === 'accessories') {
      return products
        .filter(p =>
          ['Footwear & Shoes', 'Watches', 'Bags & Luggage', 'Luxe', 'Beauty'].includes(p.parentCategory)
        )
        .slice(0, 8);
    }
    return products.filter(p => p.parentCategory === filter).slice(0, 8);
  }, [products, filter]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || loading || !items.length) return undefined;
    const ctx = gsap.context(() => {
      animateStaggerSection(el.querySelectorAll('.product-card'), gridRef.current || el, {
        y: 28,
        stagger: 0.06,
        duration: 0.7,
      });
    }, el);
    return () => ctx.revert();
  }, [loading, filter, items.length]);

  return (
    <section className="sx-trending-section" ref={sectionRef} aria-label="Trending products">
      <div className="sx-wrap">
        <div className="sx-section-intro">
          <div>
            <span className="sx-eyebrow">THE PIECES TO KNOW</span>
            <h2>
              Trending <em>right now.</em>
            </h2>
            <p>
              Current obsessions, sharp tailoring, and archival silhouettes curated from our live catalog.
            </p>
          </div>
          <Link to="/shop" className="sx-text-link">
            Shop Trending Edit <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="sx-filter-pills" role="tablist" aria-label="Filter trending products">
          {FILTERS.map(f => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              className={filter === f.key ? 'active' : ''}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <LoadingState error={error} />
        ) : (
          <div className="product-grid" ref={gridRef}>
            {items.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
