import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Safely animates text using GSAP SplitText with automatic cleanup/fallback
 * so content is never left hidden if interrupted or reduced-motion is enabled.
 */
export function animateSplitHeadline(target, vars = {}) {
  if (!target || prefersReducedMotion()) return null;
  try {
    const split = new SplitText(target, { type: 'lines,words', linesClass: 'sx-split-line' });
    gsap.set(split.lines, { overflow: 'hidden' });
    const tween = gsap.from(split.words, {
      yPercent: 110,
      opacity: 0,
      duration: 0.9,
      stagger: 0.045,
      ease: 'power4.out',
      clearProps: 'transform,opacity',
      ...vars,
    });
    return { split, tween };
  } catch {
    return gsap.from(target, {
      y: 26,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      ...vars,
    });
  }
}

/**
 * Coordinates the hero entrance sequence: background scale-in, split headline,
 * staggered copy + CTA, and floating editorial look card.
 */
export function createHeroEntrance(rootEl) {
  if (!rootEl || prefersReducedMotion()) return null;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  const bgImg = rootEl.querySelector('.sx-hero-media img');
  const kicker = rootEl.querySelector('.sx-hero-kicker');
  const headline = rootEl.querySelector('.sx-hero-title');
  const copy = rootEl.querySelector('.sx-hero-desc');
  const actions = rootEl.querySelector('.sx-hero-actions');
  const metaStrip = rootEl.querySelector('.sx-hero-meta-strip');

  if (bgImg) {
    tl.fromTo(
      bgImg,
      { scale: 1.12, opacity: 0.7 },
      { scale: 1.02, opacity: 1, duration: 1.35, ease: 'power2.out', clearProps: 'opacity' },
      0
    );
  }
  if (kicker) {
    tl.from(kicker, { y: 18, opacity: 0, duration: 0.65, clearProps: 'transform,opacity' }, 0.12);
  }
  if (headline) {
    try {
      const split = new SplitText(headline, { type: 'lines,words', linesClass: 'sx-split-line' });
      gsap.set(split.lines, { overflow: 'hidden' });
      tl.from(
        split.words,
        {
          yPercent: 105,
          opacity: 0,
          duration: 0.85,
          stagger: 0.055,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
        },
        0.2
      );
    } catch {
      tl.from(headline, { y: 32, opacity: 0, duration: 0.8, clearProps: 'transform,opacity' }, 0.2);
    }
  }
  if (copy) {
    tl.from(copy, { y: 22, opacity: 0, duration: 0.7, clearProps: 'transform,opacity' }, 0.42);
  }
  if (actions) {
    tl.from(actions, { y: 20, opacity: 0, duration: 0.7, clearProps: 'transform,opacity' }, 0.52);
  }
  if (metaStrip) {
    tl.from(metaStrip, { y: 16, opacity: 0, duration: 0.65, clearProps: 'transform,opacity' }, 0.62);
  }
  return tl;
}

/**
 * Scroll-triggered stagger reveal for grids/cards. Uses fromTo + clearProps so
 * elements never remain stuck invisible when scrolling rapidly.
 */
export function animateStaggerSection(elements, triggerEl, opts = {}) {
  if (!elements?.length || !triggerEl || prefersReducedMotion()) return null;
  const count = elements.length;
  const stagger = Math.min(opts.stagger ?? 0.04, 0.35 / Math.max(count, 1));
  return gsap.fromTo(
    elements,
    { y: opts.y ?? 18 },
    {
      y: 0,
      duration: opts.duration ?? 0.5,
      stagger,
      ease: opts.ease ?? 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: triggerEl,
        start: opts.start ?? 'top 95%',
        once: true,
      },
    }
  );
}

/**
 * Smooth seamless GSAP marquee for brand logos.
 */
export function createInfiniteMarquee(trackEl, duration = 28) {
  if (!trackEl || prefersReducedMotion()) return null;
  const tween = gsap.to(trackEl, {
    xPercent: -50,
    repeat: -1,
    duration,
    ease: 'none',
  });
  const pause = () => tween.pause();
  const play = () => tween.play();
  trackEl.addEventListener('mouseenter', pause);
  trackEl.addEventListener('mouseleave', play);
  return () => {
    trackEl.removeEventListener('mouseenter', pause);
    trackEl.removeEventListener('mouseleave', play);
    tween.kill();
  };
}

/**
 * Inner-page coordinated GSAP entrance: reveals [data-slk-hero], [data-slk-head],
 * and scroll-triggers [data-slk-reveal] & [data-slk-stagger] blocks safely.
 */
export function useInnerPageGsap(rootRef, deps = []) {
  // Pure helper called inside React useEffect with gsap.context()
}

export function initInnerPageMotion(rootEl) {
  if (!rootEl || prefersReducedMotion()) return null;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  const heroItems = rootEl.querySelectorAll('[data-slk-hero]');
  if (heroItems.length) {
    tl.fromTo(
      heroItems,
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, clearProps: 'transform,opacity' },
      0
    );
  }

  const staggerGroups = rootEl.querySelectorAll('[data-slk-stagger-group]');
  staggerGroups.forEach(group => {
    const items = group.querySelectorAll('[data-slk-item], .product-card, .slk-card, .cat-tile-editorial, .seller-card');
    if (!items.length) return;
    const step = Math.min(0.03, 0.32 / Math.max(items.length, 1));
    gsap.fromTo(
      items,
      { y: 18 },
      {
        y: 0,
        duration: 0.5,
        stagger: step,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: group,
          start: 'top 96%',
          once: true,
        },
      }
    );
  });

  const reveals = rootEl.querySelectorAll('[data-slk-reveal]');
  reveals.forEach(el => {
    gsap.fromTo(
      el,
      { y: 18 },
      {
        y: 0,
        duration: 0.55,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 96%',
          once: true,
        },
      }
    );
  });

  return tl;
}

export function animateGalleryImage(imgEl) {
  if (!imgEl || prefersReducedMotion()) return null;
  return gsap.fromTo(
    imgEl,
    { opacity: 0.45, scale: 1.04 },
    { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out', clearProps: 'opacity,transform' }
  );
}

export function animateOrderSuccess(rootEl) {
  if (!rootEl || prefersReducedMotion()) return null;
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  const badge = rootEl.querySelector('.slk-success-badge');
  const ring = rootEl.querySelector('.slk-success-ring');
  const parts = rootEl.querySelectorAll('[data-slk-success-item]');
  if (ring) {
    tl.fromTo(ring, { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.65, ease: 'back.out(1.8)', clearProps: 'transform,opacity' }, 0);
  }
  if (badge) {
    tl.fromTo(badge, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 0.1);
  }
  if (parts.length) {
    tl.fromTo(parts, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, clearProps: 'transform,opacity' }, 0.22);
  }
  return tl;
}

