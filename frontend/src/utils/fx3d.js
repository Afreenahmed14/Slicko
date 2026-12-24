// Site-wide 3D effects: scroll-in cards and hero depth.
// Uses the `rotate` / `translate` CSS properties so it doesn't fight GSAP or hover transforms.
const CARDS = '.slk-card,.product-card,.cat-block,.order-card,.seller-card,.coupon-card,.profile-card,.summary-card,.tracking-card,.checkout-card,.slk-co-card,.auth-card,.wishlist-count-card,.sx-letter-card,.contact-cards > *';
const HEROES = '.slk-ref-hero,.sx-hero-stage-wrap,.wishlist-hero';

export function initFx3d() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const seen = new WeakSet();
  const io = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target);
      e.target.animate(
        [{ translate: '0 40px' }, { translate: '0 0' }],
        { duration: 700, delay: Math.min(i, 7) * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }
      );
    });
  }, { threshold: 0.08 });

  const scan = () => document.querySelectorAll(CARDS).forEach(el => {
    if (seen.has(el) || el.closest('[data-slk-item]')) return; // GSAP already animates these
    seen.add(el);
    io.observe(el);
  });
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  }).observe(document.getElementById('root'), { childList: true, subtree: true });
  scan();

  if (!window.matchMedia('(hover: hover)').matches) return;
  let hero = null;
  const position = (el, e) => {
    const r = el.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5, r.width];
  };
  const resetHero = () => {
    hero?.querySelectorAll('img').forEach(img => { img.style.translate = ''; });
    hero = null;
  };
  document.addEventListener('pointermove', e => {
    const nextHero = e.target.closest?.(HEROES);
    if (nextHero !== hero) resetHero();
    if (nextHero) {
      hero = nextHero;
      const [x, y] = position(hero, e);
      hero.querySelectorAll('img').forEach(img => { img.style.translate = `${x * -16}px ${y * -12}px`; });
    }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', resetHero);
}
