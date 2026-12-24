import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from '../../../context/StoreContext';
import { getFallbackImage } from '../../../api';
import { money } from '../../../utils';
import { gsap, animateStaggerSection } from '../../../utils/gsapAnimations';

const LOOK_PHOTO =
  'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1400&q=86';

const HOTSPOT_COORDS = [
  { left: '50%', top: '34%', role: '01 / Tailored Layer' },
  { left: '47%', top: '57%', role: '02 / Core Silhouette' },
  { left: '53%', top: '79%', role: '03 / Finishing Accent' },
];

export default function ShopTheLookSection({ products }) {
  const { addToCart } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [addedId, setAddedId] = useState(null);
  const sectionRef = useRef(null);

  // Pick 3 distinct real products (ideally women's outerwear/top, bottom/dress, and bag/shoe/luxe)
  const lookItems = useMemo(() => {
    if (!products?.length) return [];
    const women = products.filter(p => p.parentCategory === "Women's Clothing");
    const acc = products.filter(p =>
      ['Bags & Luggage', 'Footwear & Shoes', 'Luxe', 'Watches'].includes(p.parentCategory)
    );
    const chosen = [
      women[0] || products[0],
      women[2] || products[1],
      acc[0] || products[2],
    ].filter(Boolean);
    // Deduplicate in case catalog is tiny
    const unique = [];
    const seen = new Set();
    for (const item of [...chosen, ...products]) {
      if (!item || seen.has(item.id)) continue;
      seen.add(item.id);
      unique.push(item);
      if (unique.length === 3) break;
    }
    return unique;
  }, [products]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !lookItems.length) return undefined;
    const ctx = gsap.context(() => {
      animateStaggerSection(el.querySelectorAll('.sx-hotspot'), el, {
        y: 12,
        stagger: 0.14,
        duration: 0.65,
      });
    }, el);
    return () => ctx.revert();
  }, [lookItems.length]);

  const activeItem = lookItems[selectedIdx] || lookItems[0];

  const handleAdd = item => {
    if (!item) return;
    const ok = addToCart(item);
    if (ok !== false) {
      setAddedId(item.id);
      window.setTimeout(() => setAddedId(null), 1600);
    }
  };

  return (
    <section className="sx-shop-look-section" ref={sectionRef} aria-label="Shop the complete look">
      <div className="sx-wrap sx-shop-look-grid">
        {/* Left: Full-outfit fashion photo with interactive hotspots */}
        <div className="sx-shop-look-stage">
          <div className="sx-shop-look-frame">
            <img
              src={LOOK_PHOTO}
              alt="Model styled in a complete SLICKO editorial outfit"
              loading="lazy"
              decoding="async"
              onError={e => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getFallbackImage();
              }}
            />
            <span className="sx-look-badge">SHOP THE LOOK · ISSUE 01</span>

            {lookItems.map((item, i) => {
              const coord = HOTSPOT_COORDS[i];
              const isSelected = selectedIdx === i;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sx-hotspot ${isSelected ? 'is-active' : ''}`}
                  style={{ left: coord.left, top: coord.top }}
                  onClick={() => setSelectedIdx(i)}
                  aria-label={`Inspect ${item.title}`}
                  aria-pressed={isSelected}
                >
                  <Plus size={15} />
                  <span className="sx-hotspot-tip">{item.title}</span>
                </button>
              );
            })}
          </div>

          {/* Floating interactive preview card for active hotspot */}
          {activeItem && (
            <div className="sx-look-popover" role="region" aria-live="polite">
              <Link to={`/product/${activeItem.id}`} className="sx-look-pop-thumb">
                <img
                  src={activeItem.thumbnail || activeItem.images?.[0]}
                  alt={activeItem.title}
                  onError={e => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getFallbackImage();
                  }}
                />
              </Link>
              <div className="sx-look-pop-info">
                <small>{HOTSPOT_COORDS[selectedIdx]?.role} · {activeItem.brand || 'SLICKO'}</small>
                <Link to={`/product/${activeItem.id}`}>
                  <b>{activeItem.title}</b>
                </Link>
                <div className="sx-look-pop-price">{money(activeItem.price)}</div>
              </div>
              <div className="sx-look-pop-actions">
                <button
                  type="button"
                  className={`sx-look-add ${addedId === activeItem.id ? 'is-added' : ''}`}
                  onClick={() => handleAdd(activeItem)}
                >
                  {addedId === activeItem.id ? <Check size={14} /> : <ShoppingBag size={14} />}
                  <span>{addedId === activeItem.id ? 'Added' : 'Add'}</span>
                </button>
                <Link to={`/product/${activeItem.id}`} className="sx-look-view" aria-label="View product details">
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right: Editorial story + selectable piece breakdown */}
        <div className="sx-shop-look-copy">
          <span className="sx-eyebrow">THE ART OF GETTING DRESSED</span>
          <h2>
            See it.
            <br />
            <em>Love it.</em>
            <br />
            Wear it.
          </h2>
          <p>
            Styled from head to toe with precision proportion. Select any interactive hotspot on the portrait—or choose a piece below—to inspect details and add directly to your bag.
          </p>

          <div className="sx-look-pieces">
            {lookItems.map((item, i) => {
              const isSelected = selectedIdx === i;
              return (
                <div key={item.id} className={`sx-look-piece-row ${isSelected ? 'is-active' : ''}`}>
                  <button
                    type="button"
                    className="sx-look-piece-select"
                    onClick={() => setSelectedIdx(i)}
                  >
                    <span className="sx-piece-num">0{i + 1}</span>
                    <img
                      src={item.thumbnail || item.images?.[0]}
                      alt=""
                      loading="lazy"
                      onError={e => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getFallbackImage();
                      }}
                    />
                    <span className="sx-piece-text">
                      <small>{item.brand || 'SLICKO SELECT'}</small>
                      <b>{item.title}</b>
                    </span>
                    <strong className="sx-piece-price">{money(item.price)}</strong>
                  </button>
                  <div className="sx-piece-btns">
                    <button
                      type="button"
                      className="sx-piece-bag"
                      onClick={() => handleAdd(item)}
                      aria-label={`Add ${item.title} to bag`}
                    >
                      {addedId === item.id ? <Check size={14} /> : <ShoppingBag size={14} />}
                    </button>
                    <Link
                      to={`/product/${item.id}`}
                      className="sx-piece-link"
                      aria-label={`Open ${item.title}`}
                    >
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <Link to="/shop" className="sx-text-link sx-look-all">
            Explore the Full Edit <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
