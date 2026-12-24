import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { getFallbackImage } from '../../../api';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../../utils/gsapAnimations';

const colPhoto = id =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;

const COLLECTIONS = [
  {
    name: 'Winter Collection',
    tag: '01 / ARCHIVE OUTERWEAR',
    subtitle: 'Heavyweight wool coats & layered knits',
    image: colPhoto('photo-1543076447-215ad9ba6923'),
    to: '/shop?category=WinterWear',
  },
  {
    name: 'Denim Edit',
    tag: '02 / RAW SELVEDGE',
    subtitle: 'Relaxed indigo tailoring & washed utility',
    image: colPhoto('photo-1516257984-b1b4d707412e'),
    to: "/shop?category=Men's%20Clothing",
  },
  {
    name: 'Streetwear',
    tag: '03 / OFF-DUTY FORM',
    subtitle: 'Boxy silhouettes & graphic essentials',
    image: colPhoto('photo-1523381210434-271e8be1f52b'),
    to: '/shop?category=New%20Arrivals',
  },
  {
    name: 'Ethnic Wear',
    tag: '04 / MODERN HERITAGE',
    subtitle: 'Contemporary festive drapes & craftsmanship',
    image: colPhoto('photo-1585487000160-6ebcfceb0d03'),
    to: "/shop?category=Women's%20Clothing",
  },
  {
    name: 'Office Chic',
    tag: '05 / POWER TAILORING',
    subtitle: 'Sharp blazers, fluid trousers & tonal shirts',
    image: colPhoto('photo-1525507119028-ed4c629a60a3'),
    to: "/shop?category=Women's%20Clothing",
  },
  {
    name: 'Party Edit',
    tag: '06 / AFTER HOURS',
    subtitle: 'Sculptural evening dresses & statement pieces',
    image: colPhoto('photo-1515372039744-b8f02a3ae446'),
    to: '/shop?category=Luxe',
  },
  {
    name: 'Casual Vibes',
    tag: '07 / DAILY UNIFORM',
    subtitle: 'Breathable cottons & effortless layers',
    image: colPhoto('photo-1488161628813-04466f872be2'),
    to: "/shop?category=Men's%20Clothing",
  },
];

export default function ImmersiveCollections() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || prefersReducedMotion()) return undefined;

    const mm = ScrollTrigger.matchMedia();

    mm.add('(min-width: 992px)', () => {
      const getScrollDist = () => {
        const parent = track.parentElement;
        if (!parent) return 0;
        return Math.max(0, track.scrollWidth - parent.clientWidth + 48);
      };

      const tween = gsap.to(track, {
        x: () => -getScrollDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top 68px',
          end: () => `+=${Math.max(800, getScrollDist() * 1.15)}`,
          scrub: 0.9,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Subtle 3D perspective & scale cadence across cards during horizontal scroll
      const cards = track.querySelectorAll('.sx-col-card');
      cards.forEach((card, idx) => {
        gsap.fromTo(
          card,
          { rotateY: idx % 2 === 0 ? -5 : 5, scale: 0.96 },
          {
            rotateY: idx % 2 === 0 ? 4 : -4,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 68px',
              end: () => `+=${Math.max(800, getScrollDist() * 1.15)}`,
              scrub: 1,
            },
          }
        );
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      className="sx-collections-section"
      id="collections"
      ref={sectionRef}
      aria-label="Immersive collections"
    >
      <div className="sx-collections-glow" aria-hidden="true" />
      <div className="sx-collections-shell">
        <div className="sx-collections-intro">
          <span className="sx-eyebrow">CURATED UNIVERSES · 07 EDITS</span>
          <h2>
            Not just a look.
            <br />
            <em>A whole feeling.</em>
          </h2>
          <p>
            Seven distinct aesthetic chapters—from winter tailoring and raw denim to evening allure. Scroll to move through the gallery.
          </p>
          <Link to="/shop" className="sx-outline-cta">
            Explore All Collections <ArrowUpRight size={15} />
          </Link>
          <span className="sx-collections-foot">THE SLICKO ARCHIVE — 2026</span>
        </div>

        <div className="sx-collections-viewport">
          <div className="sx-collections-track" ref={trackRef}>
            {COLLECTIONS.map((col, idx) => (
              <Link
                key={col.name}
                to={col.to}
                className={`sx-col-card ${idx % 2 === 1 ? 'is-offset' : ''}`}
              >
                <div className="sx-col-media">
                  <img
                    src={col.image}
                    alt={col.name}
                    loading="lazy"
                    decoding="async"
                    onError={e => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackImage();
                    }}
                  />
                  <div className="sx-col-shade" aria-hidden="true" />
                </div>
                <span className="sx-col-num">0{idx + 1}</span>
                <div className="sx-col-caption">
                  <small>{col.tag}</small>
                  <h3>{col.name}</h3>
                  <p>{col.subtitle}</p>
                  <span className="sx-col-link">
                    Discover <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
