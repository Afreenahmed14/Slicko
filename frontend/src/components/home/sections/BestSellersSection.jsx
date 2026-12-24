import React, { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import ProductCard from '../../ProductCard';
import { LoadingState } from '../../../pages/shared/CatalogShared';
import { gsap, animateStaggerSection } from '../../../utils/gsapAnimations';

export default function BestSellersSection({ products, loading }) {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  const bestSellers = useMemo(() => {
    if (!products?.length) return [];
    const fashionPool = products.filter(p => p.parentCategory !== 'Home And Living');
    const rest = fashionPool.slice(8);
    const pool = rest.length >= 8 ? rest : fashionPool.length >= 8 ? fashionPool : products;
    return [...pool].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 8);
  }, [products]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || loading || !bestSellers.length) return undefined;
    const ctx = gsap.context(() => {
      animateStaggerSection(el.querySelectorAll('.product-card'), gridRef.current || el, {
        y: 28,
        stagger: 0.06,
        duration: 0.7,
      });
    }, el);
    return () => ctx.revert();
  }, [loading, bestSellers.length]);

  return (
    <section className="sx-best-section" ref={sectionRef} aria-label="Best sellers">
      <div className="sx-wrap">
        <div className="sx-section-intro">
          <div>
            <span className="sx-eyebrow">THE SLICKO SIGNATURE</span>
            <h2>
              Best Sellers & <em>Icons.</em>
            </h2>
            <p>
              Top-rated wardrobe staples and enduring silhouettes loved across the marketplace.
            </p>
          </div>
          <Link to="/shop" className="sx-text-link">
            Discover More <ArrowUpRight size={15} />
          </Link>
        </div>

        {loading ? (
          <LoadingState />
        ) : (
          <div className="product-grid" ref={gridRef}>
            {bestSellers.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
