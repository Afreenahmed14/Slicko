import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { BRAND_EDIT_GROUPS } from '../../api';
import { useCatalog, LoadingState } from '../shared/CatalogShared';
import { gsap, initInnerPageMotion } from '../../utils/gsapAnimations';
import './Brands.css';


const FEATURED_BRAND_SPOTS = [
  {
    name: 'ZARA',
    tagline: 'Architectural Tailoring',
    image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: "Levi's",
    tagline: 'Denim Collection',
    image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'H&M',
    tagline: 'Contemporary Essentials',
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Calvin Klein',
    tagline: 'Minimalist Silhouettes',
    image: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=900&q=85',
  },
];

const NON_FASHION_BRANDS = new Set(['Annibale Colombo', 'Bath Trends', 'Furniture Co.', 'Gigabyte', 'Knoll']);

export default function Brands() {
  const { products, loading, error } = useCatalog();
  const [query, setQuery] = useState('');
  const pageRef = useRef(null);

  const brandList = useMemo(() => {
    const map = new Map();
    const seedGroups = [
      ...(BRAND_EDIT_GROUPS?.MEN || []).map(b => ({ name: b, category: 'Menswear' })),
      ...(BRAND_EDIT_GROUPS?.WOMEN || []).map(b => ({ name: b, category: 'Womenswear' })),
    ];
    seedGroups.forEach(item => {
      if (!map.has(item.name)) {
        map.set(item.name, { name: item.name, categories: new Set([item.category]), count: 0 });
      } else {
        map.get(item.name).categories.add(item.category);
      }
    });
    products.forEach(p => {
      if (!p.brand) return;
      const clean = p.brand.trim();
      if (!clean || clean === 'SLICKO SELECT') return;
      if (NON_FASHION_BRANDS.has(clean)) return;
      if (!map.has(clean)) {
        map.set(clean, { name: clean, categories: new Set([p.parentCategory || p.category || 'Fashion']), count: 1 });
      } else {
        const entry = map.get(clean);
        entry.count += 1;
        if (p.parentCategory || p.category) entry.categories.add(p.parentCategory || p.category);
      }
    });
    const list = Array.from(map.values())
      .filter(b => b.count !== 1) // hide brands with only one style
      .map(b => ({
        name: b.name,
        count: b.count,
        hint: Array.from(b.categories).slice(0, 2).join(' · '),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products]);

  const visibleBrands = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brandList.filter(b => {
      if (q && !b.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [brandList, query]);

  React.useLayoutEffect(() => {
    if (loading) return;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, [loading]);

  return (
    <main className="slk-ref-page" ref={pageRef}>
      <section className="slk-ref-hero">
        <div className="slk-ref-hero-inner">
          <div className="slk-ref-hero-copy" data-slk-hero>
            <h1>Top Brands</h1>
            <p>Discover your favourite fashion houses and explore their latest collections.</p>
          </div>
        </div>
        <div className="slk-ref-hero-media">
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85"
            alt="SLICKO Top Fashion Brands"
            style={{ objectPosition: 'center 42%' }}
          />
        </div>
      </section>

      <div className="slk-ref-container">
        <div className="slk-brands-toolbar slk-brands-toolbar-clean">
          <p className="slk-brands-intro">A considered edit of labels shaping the season.</p>
          <div className="slk-brands-search">
            <Search size={14} />
            <input type="search" placeholder="Search brands..." value={query}
              onChange={e => setQuery(e.target.value)} aria-label="Search brands" />
          </div>
        </div>

        {loading || error ? (
          <LoadingState loading={loading} error={error} />
        ) : visibleBrands.length === 0 ? (
          <div className="empty-state" style={{ marginBottom: 40 }}>
            <h2>No brands match "{query}"</h2>
            <p>Try another brand name or clear your search.</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setQuery('');
              }}
            >
              Show All Brands
            </button>
          </div>
        ) : (
          <section className="slk-brands-grid">
            {visibleBrands.map(brand => (
              <Link
                key={brand.name}
                to={`/shop?search=${encodeURIComponent(brand.name)}`}
                className="slk-brand-tile"
              >
                <span className="slk-brand-initial" aria-hidden="true">{brand.name[0]}</span>
                <span className="slk-brand-wordmark">{brand.name}</span>
                <span className="slk-brand-meta">
                  {brand.count > 0 ? `${brand.count} styles · ` : ''}
                  {brand.hint || 'Explore'}
                </span>
              </Link>
            ))}
          </section>
        )}



        <h2 className="slk-featured-brands-head">Featured Brands</h2>
        <section className="slk-featured-brands-grid" data-slk-stagger-group>
          {FEATURED_BRAND_SPOTS.map(spot => (
            <Link
              key={spot.name}
              to={`/shop?search=${encodeURIComponent(spot.name)}`}
              className="slk-featured-brand-card"
              data-slk-item
            >
              <div className="slk-featured-brand-copy">
                <h3>{spot.name}</h3>
                <p>{spot.tagline}</p>
                <span className="slk-featured-brand-cta">
                  Explore <ArrowRight size={14} />
                </span>
              </div>
              <div className="slk-featured-brand-media">
                <img src={spot.image} alt={spot.name} loading="lazy" />
              </div>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
