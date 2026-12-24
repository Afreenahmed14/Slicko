import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { useCatalog, LoadingState } from '../shared/CatalogShared';
import { inCategory } from '../../utils';
import { gsap, initInnerPageMotion } from '../../utils/gsapAnimations';
import './Deals.css';

const DEAL_CATEGORIES = [
  { id: 'all', label: 'All Offers' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'accessories', label: 'Accessories' },
  { id: 'beauty', label: 'Beauty' },
];

const FEATURED_OFFERS = [
  {
    id: 'winter-edit',
    title: 'Winter Edit',
    subtitle: 'Min. 40% Off',
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=85',
    to: "/shop?category=Women's%20Clothing&sort=discount",
  },
  {
    id: 'festive-offers',
    title: 'Festive Offers',
    subtitle: 'Up to 50% Off',
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=85',
    to: "/shop?category=Men's%20Clothing&sort=discount",
  },
  {
    id: 'sneaker-fest',
    title: 'Sneaker Fest',
    subtitle: 'Up to 50% Off',
    category: 'footwear',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85',
    to: '/shop?category=Footwear&sort=discount',
  },
  {
    id: 'brand-deals',
    title: 'Brand Deals',
    subtitle: 'Flat 30% Off',
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
    to: '/shop?category=Bags%20%26%20Accessories&sort=discount',
  },
];

export default function Deals() {
  const { products, loading, error } = useCatalog();
  const [activeCat, setActiveCat] = useState('all');
  const pageRef = useRef(null);

  const visibleOffers = useMemo(() => {
    if (activeCat === 'all') return FEATURED_OFFERS;
    const filtered = FEATURED_OFFERS.filter(o => o.category === activeCat);
    return filtered.length ? filtered : FEATURED_OFFERS;
  }, [activeCat]);

  const dealProducts = useMemo(() => {
    let list = [...products].filter(p => Number(p.discountPercentage || 0) > 0);
    if (activeCat === 'fashion') {
      list = list.filter(
        p =>
          inCategory(p, "Women's Clothing") ||
          inCategory(p, "Men's Clothing") ||
          inCategory(p, "Kids' Clothing")
      );
    } else if (activeCat === 'footwear') {
      list = list.filter(p => inCategory(p, 'Footwear'));
    } else if (activeCat === 'accessories') {
      list = list.filter(p => inCategory(p, 'Bags & Accessories') || inCategory(p, 'Watches') || inCategory(p, 'Jewellery'));
    } else if (activeCat === 'beauty') {
      list = list.filter(p => inCategory(p, 'Beauty & Personal Care') || inCategory(p, 'Beauty'));
    }
    return list
      .sort((a, b) => Number(b.discountPercentage || 0) - Number(a.discountPercentage || 0))
      .slice(0, 12);
  }, [products, activeCat]);

  React.useLayoutEffect(() => {
    if (loading) return;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, [loading, activeCat]);

  return (
    <main className="slk-ref-page" ref={pageRef}>
      <section className="slk-ref-hero">
        <div className="slk-ref-hero-inner">
          <div className="slk-ref-hero-copy" data-slk-hero>
            <h1>
              Big Deals
              <br />
              <span className="accent">Bigger Savings</span>
            </h1>
            <p>Up to 70% OFF on top fashion brands, footwear drops & seasonal edits.</p>
          </div>
        </div>
        <div className="slk-ref-hero-media">
          <img
            src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85"
            alt="SLICKO Big Deals Fashion Edit"
          />
        </div>
      </section>

      <div className="slk-ref-container">
        <div className="slk-ref-chips-wrap">
          <div className="slk-ref-chips" role="tablist" aria-label="Deal categories">
            {DEAL_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCat === cat.id}
                className={`slk-ref-chip${activeCat === cat.id ? ' active' : ''}`}
                onClick={() => setActiveCat(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <section className="slk-deals-offers-grid" data-slk-stagger-group>
          {visibleOffers.map(offer => (
            <Link key={offer.id} to={offer.to} className="slk-deal-offer-card" data-slk-item>
              <div className="slk-deal-offer-copy">
                <h2>{offer.title}</h2>
                <p className="slk-deal-offer-discount">{offer.subtitle}</p>
                <span className="slk-deal-offer-cta">
                  Shop Now <ArrowRight size={15} />
                </span>
              </div>
              <div className="slk-deal-offer-media">
                <img src={offer.image} alt={offer.title} loading="lazy" />
              </div>
            </Link>
          ))}
        </section>

        <div className="slk-deals-catalog-head">
          <h3>Live Markdowns</h3>
          <span>{dealProducts.length} marked-down styles available</span>
        </div>

        {loading || error ? (
          <LoadingState loading={loading} error={error} />
        ) : (
          <div className="slk-deals-grid" data-slk-stagger-group>
            {dealProducts.map(p => (
              <ProductCard key={p.id} product={p} variant="studio" />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
