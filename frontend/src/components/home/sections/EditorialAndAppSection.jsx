import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Heart,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
} from 'lucide-react';
import { getFallbackImage } from '../../../api';
import { gsap, animateStaggerSection, prefersReducedMotion } from '../../../utils/gsapAnimations';

const EDITORIAL_IMG =
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1800&q=86';
const APP_LOOK_IMG =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=84';

export default function EditorialAndAppSection() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  const bannerRef = useRef(null);
  const benefitsRef = useRef(null);
  const appRef = useRef(null);

  useEffect(() => {
    const banner = bannerRef.current;
    const benefits = benefitsRef.current;
    const app = appRef.current;
    if (!banner || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      const img = banner.querySelector('.sx-ed-img');
      if (img) {
        gsap.to(img, {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: banner,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
      if (benefits) {
        animateStaggerSection(benefits.querySelectorAll('.sx-benefit-item'), benefits, {
          y: 20,
          stagger: 0.08,
          duration: 0.65,
        });
      }
      if (app) {
        animateStaggerSection(app.querySelectorAll('[data-app-anim]'), app, {
          y: 26,
          stagger: 0.1,
          duration: 0.75,
        });
      }
    });
    return () => ctx.revert();
  }, []);

  const onSubscribe = e => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail('');
  };

  return (
    <>
      {/* Dramatic Full-Width Editorial Interlude */}
      <section className="sx-editorial-banner" ref={bannerRef} aria-label="SLICKO Manifesto">
        <img
          className="sx-ed-img"
          src={EDITORIAL_IMG}
          alt="SLICKO editorial campaign portrait"
          loading="lazy"
          decoding="async"
          onError={e => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = getFallbackImage();
          }}
        />
        <div className="sx-editorial-overlay" aria-hidden="true" />
        <div className="sx-wrap sx-editorial-inner">
          <div className="sx-editorial-copy">
            <span className="sx-eyebrow">A DIFFERENT POINT OF VIEW</span>
            <h2>
              Wear what
              <br />
              <em>moves you.</em>
            </h2>
            <p>
              Fashion is personal architecture. Explore timeless silhouettes, tactile fabrics, and independent labels curated for the way you move.
            </p>
            <Link to="/shop" className="sx-hero-cta">
              <span>FIND YOUR NEXT FAVOURITE</span>
              <i>
                <ArrowUpRight size={16} />
              </i>
            </Link>
          </div>
          <span className="sx-editorial-stamp">
            <Sparkles size={15} /> SLICKO ATELIER · EST. 2026
          </span>
        </div>
      </section>

      {/* Why Shop With SLICKO */}
      <section className="sx-benefits-section" ref={benefitsRef} aria-label="Why shop with SLICKO">
        <div className="sx-wrap sx-benefits-grid">
          <div className="sx-benefit-item">
            <Truck size={22} />
            <div>
              <b>Express Delivery</b>
              <small>Complimentary across India over ₹2,999</small>
            </div>
          </div>
          <div className="sx-benefit-item">
            <ShieldCheck size={22} />
            <div>
              <b>Authenticated Labels</b>
              <small>Direct from verified international & Indian houses</small>
            </div>
          </div>
          <div className="sx-benefit-item">
            <RotateCcw size={22} />
            <div>
              <b>Effortless Returns</b>
              <small>14-day doorstep pickup & instant resolution</small>
            </div>
          </div>
          <div className="sx-benefit-item">
            <Heart size={22} />
            <div>
              <b>Considered Curation</b>
              <small>Every piece selected for quality & silhouette</small>
            </div>
          </div>
        </div>
      </section>

      {/* App Promotion & Private Letter */}
      <section className="sx-app-news-section" ref={appRef} aria-label="SLICKO App and Newsletter">
        <div className="sx-wrap sx-app-news-grid">
          {/* App Showcase */}
          <div className="sx-app-card" data-app-anim>
            <div className="sx-app-copy">
              <span className="sx-eyebrow">SLICKO MOBILE CONCIERGE</span>
              <h2>
                The runway in
                <br />
                <em>your pocket.</em>
              </h2>
              <p>
                Get instant drop alerts, visual lookbooks, live parcel tracking, and private member-only previews on the SLICKO experience.
              </p>
              <div className="sx-app-badges">
                <Link to="/shop?category=New%20Arrivals" className="sx-app-btn">
                  <Smartphone size={16} />
                  <span>
                    <small>EXPLORE ON WEB & MOBILE</small>
                    <b>Launch SLICKO Edit</b>
                  </span>
                </Link>
                <Link to="/account" className="sx-app-ghost">
                  Member Access <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>

            <div className="sx-app-device" aria-hidden="true">
              <div className="sx-phone-frame">
                <div className="sx-phone-notch" />
                <img
                  src={APP_LOOK_IMG}
                  alt=""
                  loading="lazy"
                  onError={e => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getFallbackImage();
                  }}
                />
                <div className="sx-phone-overlay">
                  <span>WINTER DROP · LIVE</span>
                  <b>Private Archive Access</b>
                </div>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div className="sx-letter-card" data-app-anim>
            <span className="sx-eyebrow">THE SLICKO LETTER</span>
            <h2>
              A little more
              <br />
              <em>in your inbox.</em>
            </h2>
            <p>
              First looks at seasonal campaigns, private trunk shows, and curated weekly edits—sent thoughtfully, never spam.
            </p>
            {joined ? (
              <div className="sx-letter-success" role="status">
                <Check size={16} />
                <span>You’re on the SLICKO list. Watch your inbox for our next edit.</span>
              </div>
            ) : (
              <form className="sx-letter-form" onSubmit={onSubscribe}>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for SLICKO newsletter"
                  required
                />
                <button type="submit">
                  Join the List <ArrowUpRight size={15} />
                </button>
              </form>
            )}
            <small className="sx-letter-note">
              By subscribing you receive early access to limited drops. Unsubscribe anytime.
            </small>
          </div>
        </div>
      </section>
    </>
  );
}
