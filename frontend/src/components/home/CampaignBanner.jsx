import React from 'react';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { GradBtn, SafeImg } from './Parts';

// placement "promo"  -> Favourite Dress style split banner
// placement "seasonal" -> wide Summer Essentials banner
export default function CampaignBanner({ placement }) {
  const { data } = useApi('campaigns', home.campaigns);
  const c = data?.find(x => x.placement === placement);
  if (!c) return null;
  if (placement === 'seasonal') return (
    <section className="wrap sec" aria-label={c.title}>
      <div className="season">
        <picture>{c.mobileImage && <source media="(max-width:700px)" srcSet={c.mobileImage} />}<SafeImg src={c.image} alt={c.title} loading="lazy" /></picture>
        <div className="season-copy">{c.eyebrow && <span className="eyebrow">{c.eyebrow}</span>}<h2>{c.title}</h2>{c.description && <p>{c.description}</p>}<GradBtn to={c.ctaLink}>{c.ctaText}</GradBtn></div>
      </div>
    </section>
  );
  return (
    <section className="promo" aria-label={c.title}>
      <div className="wrap promo-in">
        <div className="promo-copy"><h2>{c.title.split(/\s+(?=Up\b)/i)[0]}</h2>{c.discount > 0 && <h2>Up To <span className="grad-text">{c.discount}% Off</span></h2>}
          {c.description && <p>{c.description}</p>}<GradBtn to={c.ctaLink}>{c.ctaText}</GradBtn></div>
        <div className="promo-img"><SafeImg src={c.image} alt={c.title} loading="lazy" /></div>
      </div>
    </section>
  );
}
