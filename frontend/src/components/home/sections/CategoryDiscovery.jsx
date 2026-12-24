import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { getFallbackImage } from '../../../api';
import { gsap, animateStaggerSection, prefersReducedMotion } from '../../../utils/gsapAnimations';

const catPhoto = id =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=84`;

// 10 realistic fashion & lifestyle categories mapped to existing /shop?category=... routes
const CATEGORY_ITEMS = [
  { label: 'Women', category: "Women's Clothing", count: 'Editorial & Everyday', image: catPhoto('photo-1483985988355-763728e1935b') },
  { label: 'Men', category: "Men's Clothing", count: 'Tailoring & Street', image: catPhoto('photo-1617137968427-85924c800a22') },
  { label: 'Footwear', category: 'Footwear & Shoes', count: 'Sneakers & Boots', image: catPhoto('photo-1549298916-b41d501d3772') },
  { label: 'Bags', category: 'Bags & Luggage', count: 'Totes & Carryalls', image: catPhoto('photo-1584917865442-de89df76afd3') },
  { label: 'Watches', category: 'Watches', count: 'Precision Horology', image: catPhoto('photo-1524592094714-0f0654e20314') },
  { label: 'Jewellery & Luxe', category: 'Luxe', count: 'Curated Pieces', image: catPhoto('photo-1611652022419-a9419f74343d') },
  { label: 'Beauty', category: 'Beauty', count: 'Skincare & Scent', image: catPhoto('photo-1596462502278-27bfdc403348') },
  { label: 'WinterWear', category: 'WinterWear', count: 'Coats & Knitwear', image: catPhoto('photo-1551028719-00167b16eac5') },
  { label: 'Home & Living', category: 'Home And Living', count: 'Objects & Decor', image: catPhoto('photo-1616486338812-3dadae4b4ace') },
  { label: 'New Arrivals', category: 'New Arrivals', count: 'Just Landed', image: catPhoto('photo-1551488831-00ddcb6c6bd3') },
];

export default function CategoryDiscovery() {
  const sectionRef = useRef(null);
  const railRef = useRef(null);
  const trackRef = useRef(null);
  const tweenRef = useRef(null);
  const [activeSlug, setActiveSlug] = useState(CATEGORY_ITEMS[0].category);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const ctx = gsap.context(() => {
      animateStaggerSection(el.querySelectorAll('.sx-cat-card'), el, {
        y: 26,
        stagger: 0.03,
        duration: 0.6,
      });
    }, el);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return undefined;
    const tween = gsap.to(track, {
      xPercent: -50,
      repeat: -1,
      duration: 32,
      ease: 'none',
    });
    tweenRef.current = tween;
    const pause = () => tween.pause();
    const play = () => tween.play();
    track.addEventListener('mouseenter', pause);
    track.addEventListener('mouseleave', play);
    return () => {
      track.removeEventListener('mouseenter', pause);
      track.removeEventListener('mouseleave', play);
      tween.kill();
      tweenRef.current = null;
    };
  }, []);

  const scrollRail = dir => {
    const tween = tweenRef.current;
    if (tween) {
      const next = (tween.progress() + dir * 0.14 + 1) % 1;
      tween.progress(next);
      return;
    }
    const rail = railRef.current;
    if (rail) {
      rail.scrollBy({ left: dir * Math.max(260, rail.clientWidth * 0.5), behavior: 'smooth' });
    }
  };

  const renderGroup = copyKey => (
    <div className="sx-category-marquee-group" aria-hidden={copyKey === 'b' ? 'true' : undefined}>
      {CATEGORY_ITEMS.map((item, index) => (
        <Link
          key={`${copyKey}-${item.category}`}
          to={`/shop?category=${encodeURIComponent(item.category)}`}
          tabIndex={copyKey === 'b' ? -1 : undefined}
          className={`sx-cat-card ${activeSlug === item.category ? 'is-active' : ''}`}
          onMouseEnter={() => setActiveSlug(item.category)}
          onFocus={() => setActiveSlug(item.category)}
        >
          <div className="sx-cat-img">
            <img
              src={item.image}
              alt={item.label}
              loading="eager"
              decoding="async"
              onError={e => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getFallbackImage();
              }}
            />
            <span className="sx-cat-index">0{index + 1 === 10 ? '' : ''}{index + 1}</span>
            <span className="sx-cat-arrow">
              <ArrowUpRight size={15} />
            </span>
          </div>
          <div className="sx-cat-meta">
            <b>{item.label}</b>
            <small>{item.count}</small>
          </div>
        </Link>
      ))}
    </div>
  );

  return (
    <section className="sx-category-section" ref={sectionRef} aria-label="Category discovery">
      <div className="sx-wrap">
        <div className="sx-section-bar">
          <div>
            <span className="sx-eyebrow">CURATED DEPARTMENTS</span>
            <h2>Discover by Category</h2>
          </div>
          <div className="sx-bar-actions">
            <div className="sx-rail-arrows">
              <button type="button" onClick={() => scrollRail(-1)} aria-label="Scroll categories left">
                <ArrowLeft size={16} />
              </button>
              <button type="button" onClick={() => scrollRail(1)} aria-label="Scroll categories right">
                <ArrowRight size={16} />
              </button>
            </div>
            <Link to="/categories" className="sx-text-link">
              All Departments <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        <div className="sx-category-rail sx-category-marquee-wrap" ref={railRef}>
          <div className="sx-category-marquee-track" ref={trackRef}>
            {renderGroup('a')}
            {renderGroup('b')}
          </div>
        </div>
      </div>
    </section>
  );
}
