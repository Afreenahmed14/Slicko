import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { gsap, createHeroEntrance, prefersReducedMotion } from '../../../utils/gsapAnimations';
import { getFallbackImage } from '../../../api';
import { money } from '../../../utils';

const photo = (id, width = 1800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

const HERO_CAMPAIGNS = [
  {
    id: 'winter-26',
    num: '01',
    shortName: 'Winter Edit',
    kicker: 'NEW SEASON · WINTER COLLECTION',
    titleLine1: 'Style',
    titleLine2: 'Your Story.',
    copy: 'Architectural outerwear, sculptural footwear, and tactile winter silhouettes curated for modern presence.',
    ctaText: 'SHOP THE COLLECTION',
    ctaLink: '/shop?category=New%20Arrivals',
    promoTag: 'UP TO 70% OFF',
    sealText: 'WINTER 2026 • SLICKO ATELIER • NEW SEASON • ',
    bgImage: photo('photo-1539109136881-3be0616acf4b', 2000),
    fgImage: photo('photo-1524250502761-1ac6f2e30d43', 1000),
    thumbImage: photo('photo-1524250502761-1ac6f2e30d43', 300),
    fgLabel: 'Look 01 · Atelier',
    matchCategory: "Women's Clothing",
  },
  {
    id: 'festive-atelier',
    num: '02',
    shortName: 'Evening Atelier',
    kicker: 'EVENING ATELIER · FESTIVE EDIT',
    titleLine1: 'Crafted for',
    titleLine2: 'the Spotlight.',
    copy: 'Fluid evening drapes, luminous jewellery, and warm amber tones designed to command every room.',
    ctaText: 'EXPLORE EVENING WEAR',
    ctaLink: "/shop?category=Women's%20Clothing",
    promoTag: 'LIMITED ARCHIVE',
    sealText: 'EVENING ATELIER • FESTIVE EDIT • SLICKO LUXE • ',
    bgImage: photo('photo-1496747611176-843222e1e57c', 2000),
    fgImage: photo('photo-1566206091558-7f218b696731', 1000),
    thumbImage: photo('photo-1566206091558-7f218b696731', 300),
    fgLabel: 'Look 02 · Evening',
    matchCategory: 'Luxe',
  },
  {
    id: 'street-form',
    num: '03',
    shortName: 'Kinetic Street',
    kicker: 'KINETIC FORM · FOOTWEAR & LAYERS',
    titleLine1: 'Motion in',
    titleLine2: 'Every Step.',
    copy: 'Contemporary menswear, structured leather goods, and precision-engineered sneakers built for city cadence.',
    ctaText: 'SHOP STREET & FOOTWEAR',
    ctaLink: '/shop?category=Footwear%20%26%20Shoes',
    promoTag: 'NEW DROPS LIVE',
    sealText: 'STREET FORM • FOOTWEAR CULTURE • SLICKO 26 • ',
    bgImage: photo('photo-1523398002811-999ca8dec234', 2000),
    fgImage: photo('photo-1551028719-00167b16eac5', 1000),
    thumbImage: photo('photo-1551028719-00167b16eac5', 300),
    fgLabel: 'Look 03 · Transit',
    matchCategory: 'Footwear & Shoes',
  },
];

export default function HeroSection({ products = [] }) {
  const [active, setActive] = useState(0);
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const sealRef = useRef(null);
  const watermarkRef = useRef(null);

  const slide = HERO_CAMPAIGNS[active];

  // Pair each campaign slide with a live catalog product so the hero is immediately shoppable
  const spotlightProduct = useMemo(() => {
    if (!products?.length) return null;
    const match = products.find(p => p.parentCategory === slide.matchCategory);
    return match || products[active % products.length] || products[0];
  }, [products, slide.matchCategory, active]);

  // Automatically rotate all three landing campaigns every five seconds.
  useEffect(() => {
    const id = window.setInterval(() => {
      setActive(prev => (prev + 1) % HERO_CAMPAIGNS.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  // GSAP coordinated entrance, curtain reveal, rotating seal & scroll parallax
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const ctx = gsap.context(() => {
      createHeroEntrance(el);

      if (!prefersReducedMotion()) {
        // Architectural curtain reveal on the arched focal portrait
        const arch = el.querySelector('.sx-hero-arch');
        if (arch) {
          gsap.fromTo(
            arch,
            { clipPath: 'inset(100% 0% 0% 0% round 190px 190px 12px 12px)', scale: 1.06 },
            {
              clipPath: 'inset(0% 0% 0% 0% round 190px 190px 12px 12px)',
              scale: 1,
              duration: 1.15,
              ease: 'power4.out',
              clearProps: 'clipPath,transform',
            }
          );
        }

        // Spotlight floating card entrance
        const spot = el.querySelector('.sx-hero-spotlight');
        if (spot) {
          gsap.fromTo(
            spot,
            { x: -24, y: 20, opacity: 0 },
            { x: 0, y: 0, opacity: 1, duration: 0.85, delay: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' }
          );
        }

        // Continuous slow rotation of the circular atelier seal
        if (sealRef.current) {
          gsap.to(sealRef.current, {
            rotation: 360,
            duration: 24,
            repeat: -1,
            ease: 'none',
          });
        }

        // Scroll-driven depth parallax
        gsap.to('.sx-hero-media img', {
          yPercent: 14,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
        if (watermarkRef.current) {
          gsap.to(watermarkRef.current, {
            xPercent: -8,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        }
      }
    }, el);

    return () => ctx.revert();
  }, [active]);

  // Smooth 60fps pointer 3D depth on desktop using gsap.quickTo (zero React re-renders)
  useEffect(() => {
    const el = sectionRef.current;
    const stage = stageRef.current;
    if (!el || !stage || prefersReducedMotion()) return undefined;

    const rotX = gsap.quickTo(stage, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const rotY = gsap.quickTo(stage, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    const spot = el.querySelector('.sx-hero-spotlight');
    const shiftX = spot && gsap.quickTo(spot, 'x', { duration: 0.7, ease: 'power3.out' });
    const shiftY = spot && gsap.quickTo(spot, 'y', { duration: 0.7, ease: 'power3.out' });

    const onMove = e => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rotY(nx * 10);
      rotX(-ny * 8);
      shiftX?.(nx * -18);
      shiftY?.(ny * -14);
    };

    const onLeave = () => {
      rotX(0);
      rotY(0);
      shiftX?.(0);
      shiftY?.(0);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [active, Boolean(spotlightProduct)]);

  const prev = () => setActive(i => (i - 1 + HERO_CAMPAIGNS.length) % HERO_CAMPAIGNS.length);
  const next = () => setActive(i => (i + 1) % HERO_CAMPAIGNS.length);

  return (
    <section
      ref={sectionRef}
      className="sx-hero"
      aria-roledescription="carousel"
      aria-label="SLICKO Seasonal Campaigns"
    >
      {/* Background campaign image */}
      <div className="sx-hero-media" key={slide.id}>
        <img
          src={slide.bgImage}
          alt={`${slide.titleLine1} ${slide.titleLine2}`}
          loading="eager"
          fetchPriority="high"
        />
        <div className="sx-hero-vignette" aria-hidden="true" />
        <div className="sx-hero-warm-glow" aria-hidden="true" />
      </div>

      {/* Subtle architectural kinetic watermark */}
      <div className="sx-hero-watermark" ref={watermarkRef} aria-hidden="true">
        <span>{slide.num}</span>
        <small>MILAN · MUMBAI · PARIS · TOKYO</small>
      </div>

      {/* Main editorial grid */}
      <div className="sx-hero-inner">
        <div className="sx-hero-copy" key={`copy-${slide.id}`}>
          <span className="sx-hero-kicker">
            <i aria-hidden="true" />
            {slide.kicker}
          </span>

          <h1 className="sx-hero-title">
            {slide.titleLine1}
            <br />
            <em>{slide.titleLine2}</em>
          </h1>

          <p className="sx-hero-desc">{slide.copy}</p>

          <div className="sx-hero-actions">
            <Link className="sx-hero-cta" to={slide.ctaLink}>
              <span>{slide.ctaText}</span>
              <i>
                <ArrowUpRight size={16} />
              </i>
            </Link>
            <Link className="sx-hero-secondary" to="/categories">
              Explore Departments
            </Link>
          </div>

          <div className="sx-hero-meta-strip">
            <span className="sx-hero-promo-tag">
              <Sparkles size={12} /> {slide.promoTag}
            </span>
            <span className="sx-hero-meta-note">Complimentary Express Delivery Above ₹2,999</span>
          </div>
        </div>

        {/* Creative 3D Kinetic Runway Stage */}
        <div className="sx-hero-stage-wrap" key={`stage-${slide.id}`}>
          <div className="sx-hero-stage" ref={stageRef}>
            {/* Rotating SVG Atelier Stamp */}
            <div className="sx-hero-seal" aria-hidden="true">
              <svg ref={sealRef} viewBox="0 0 120 120" className="sx-seal-svg">
                <defs>
                  <path
                    id={`sealPath-${slide.id}`}
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text fill="#D8C2A8" fontSize="8" fontWeight="700" letterSpacing="1.8" textLength="266">
                  <textPath href={`#sealPath-${slide.id}`} textLength="266">{slide.sealText}</textPath>
                </text>
              </svg>
              <span className="sx-seal-core">{slide.num}</span>
            </div>

            {/* Arched Sculptural Editorial Portrait */}
            <div className="sx-hero-arch">
              <img
                src={slide.fgImage}
                alt={slide.fgLabel}
                loading="eager"
                onError={e => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getFallbackImage();
                }}
              />
              <div className="sx-hero-arch-shade" aria-hidden="true" />
            </div>
            <span className="sx-hero-arch-label">{slide.fgLabel}</span>

            {/* Live Shoppable Spotlight Card overlapping the stage */}
            {spotlightProduct && (
              <Link to={`/product/${spotlightProduct.id}`} className="sx-hero-spotlight">
                <div className="sx-spot-thumb">
                  <img
                    src={spotlightProduct.thumbnail || spotlightProduct.images?.[0]}
                    alt={spotlightProduct.title}
                    onError={e => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackImage();
                    }}
                  />
                </div>
                <div className="sx-spot-info">
                  <small>FEATURED PIECE · {spotlightProduct.brand || 'SLICKO'}</small>
                  <b>{spotlightProduct.title}</b>
                  <div className="sx-spot-bottom">
                    <strong>{money(spotlightProduct.price)}</strong>
                    <span>
                      Shop <ArrowUpRight size={12} />
                    </span>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Runway Filmstrip Switcher & Controls */}
      <div className="sx-hero-footer">
        <div className="sx-hero-filmstrip" role="tablist" aria-label="Campaign slides">
          {HERO_CAMPAIGNS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === active}
              aria-label={`View campaign ${item.num}: ${item.shortName}`}
              className={`sx-film-tab ${idx === active ? 'active' : ''}`}
              onClick={() => setActive(idx)}
            >
              <img src={item.thumbImage} alt="" aria-hidden="true" />
              <div className="sx-film-meta">
                <small>{item.num}</small>
                <b>{item.shortName}</b>
              </div>
              <span className="sx-film-bar">
                <i style={{ animationPlayState: 'running' }} />
              </span>
            </button>
          ))}
        </div>

        <div className="sx-hero-nav">
          <span className="sx-hero-counter">
            {slide.num} / 0{HERO_CAMPAIGNS.length}
          </span>
          <button type="button" onClick={prev} aria-label="Previous campaign">
            <ArrowLeft size={16} />
          </button>
          <button type="button" onClick={next} aria-label="Next campaign">
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
