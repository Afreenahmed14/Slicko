import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getFallbackImage } from '../../../api';
import { gsap, animateStaggerSection } from '../../../utils/gsapAnimations';

const photo = id =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=85`;

const CAMPAIGNS = [
  {
    id: 'urban-essentials',
    eyebrow: 'CAMPAIGN 01 · CITY ARCHITECTURE',
    title: 'Urban Essentials',
    description:
      'Sharp trench tailoring, structured knits, and monochrome layers built for effortless transit.',
    cta: 'Shop Urban Edit',
    to: "/shop?category=Men's%20Clothing",
    image: photo('photo-1490114538077-0a7f8cb49891'),
    variant: 'sx-camp-feature',
  },
  {
    id: 'festive-collection',
    eyebrow: 'CAMPAIGN 02 · CELEBRATION',
    title: 'Festive Collection',
    description:
      'Luminous drapes, warm metallic accents, and eveningwear crafted for unforgettable gatherings.',
    cta: 'Explore Festive',
    to: "/shop?category=Women's%20Clothing",
    image: photo('photo-1595777457583-95e059d581b8'),
    variant: 'sx-camp-tall',
  },
  {
    id: 'sneaker-culture',
    eyebrow: 'CAMPAIGN 03 · KINETIC STUDIO',
    title: 'Sneaker Culture',
    description:
      'Sculpted soles, archive runners, and limited-edition drops engineered for street cadence.',
    cta: 'Shop Footwear',
    to: '/shop?category=Footwear%20%26%20Shoes',
    image: photo('photo-1542291026-7eec264c27ff'),
    variant: 'sx-camp-offset',
  },
];

export default function CampaignShowcase() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const ctx = gsap.context(() => {
      animateStaggerSection(el.querySelectorAll('.sx-camp-card'), el, {
        y: 38,
        stagger: 0.14,
        duration: 0.85,
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section className="sx-campaigns-section" ref={sectionRef} aria-label="Editorial fashion campaigns">
      <div className="sx-wrap">
        <div className="sx-section-bar">
          <div>
            <span className="sx-eyebrow">SEASONAL STORIES</span>
            <h2>Editorial Campaigns</h2>
          </div>
          <Link to="/shop" className="sx-text-link">
            Explore All Campaigns <ArrowUpRight size={14} />
          </Link>
        </div>

        <div className="sx-campaigns-grid">
          {CAMPAIGNS.map(camp => (
            <Link key={camp.id} to={camp.to} className={`sx-camp-card ${camp.variant}`}>
              <div className="sx-camp-media">
                <img
                  src={camp.image}
                  alt={camp.title}
                  loading="lazy"
                  decoding="async"
                  onError={e => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getFallbackImage();
                  }}
                />
                <div className="sx-camp-scrim" aria-hidden="true" />
              </div>

              <div className="sx-camp-body">
                <span className="sx-camp-eyebrow">{camp.eyebrow}</span>
                <h3>{camp.title}</h3>
                <p>{camp.description}</p>
                <span className="sx-camp-cta">
                  {camp.cta} <ArrowUpRight size={15} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
