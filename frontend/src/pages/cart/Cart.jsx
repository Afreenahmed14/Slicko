import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Tag, Trash2 } from 'lucide-react';
import ConfirmModal from '../../components/ConfirmModal';
import { useStore } from '../../context/StoreContext';
import { computeTotals, money } from '../../utils';
import { getFallbackImage } from '../../api';
import { orders as ordersApi } from '../../api/services';
import { gsap, initInnerPageMotion } from '../../utils/gsapAnimations';
import './Cart.css';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart, clearCart, coupon, setCoupon } = useStore();
  const navigate = useNavigate();
  const [code, setCode] = useState(coupon);
  const [confirmClear, setConfirmClear] = useState(false);
  const { addresses } = useStore();
  const feeAddress = (addresses.find(a => a.isDefault) || addresses[0])?.id;
  const [fee, setFee] = useState(null);
  const signature = cart.map(i => `${i.id}:${i.quantity}`).join('|');
  useEffect(() => {
    let live = true; setFee(null);
    if (feeAddress && signature) ordersApi.summary(feeAddress).then(s => { if (live && s) setFee(s.deliveryFee); }).catch(() => {});
    return () => { live = false; };
  }, [feeAddress, signature]);
  const base = computeTotals(cart, coupon);
  const t = fee === null ? base : { ...base, shipping: fee, total: base.subtotal + fee };
  const pageRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setCode(coupon);
  }, [coupon]);

  useEffect(() => {
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, [cart.length === 0]);

  const totalItems = cart.reduce((s, i) => s + i.quantity, 0);

  const handleClearAll = () => {
    clearCart();
    setConfirmClear(false);
  };

  return (
    <main className="slk-ref-page" ref={pageRef}>
      <section className="slk-ref-hero">
        <div className="slk-ref-hero-inner">
          <div className="slk-ref-hero-copy" data-slk-hero>
            <h1>Your Bag</h1>
            <p>Review your curated items and proceed to checkout.</p>
          </div>
        </div>
        <div className="slk-ref-hero-media">
          <img
            src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85"
            alt="SLICKO Shopping Bag"
          />
        </div>
      </section>

      <div className="slk-cart-wrap">
        {!cart.length ? (
          <div className="empty-state" data-slk-hero>
            <div className="empty-icon">S</div>
            <h2>Your bag is waiting</h2>
            <p>Discover something timeless and add it to your bag from our curated edit.</p>
            <Link className="btn btn-primary" to="/shop">
              Start Exploring <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <>
            <div className="slk-cart-top-bar">
              <h2>
                Cart ({totalItems} {totalItems === 1 ? 'Item' : 'Items'})
              </h2>
              <button
                type="button"
                className="slk-cart-remove-all"
                onClick={() => setConfirmClear(true)}
              >
                Remove All
              </button>
            </div>

            <section className="slk-cart-list" data-slk-stagger-group>
              {cart.map(item => {
                const disc = Math.round(Number(item.discountPercentage || 0));
                const unitPrice = Math.round(Number(item.price || 0));
                const origUnit =
                  item.originalPrice && item.originalPrice > unitPrice
                    ? Math.round(item.originalPrice)
                    : disc > 0 && disc < 90
                    ? Math.round(unitPrice / (1 - disc / 100))
                    : Math.round(unitPrice * 1.25);
                const pct =
                  disc > 0 ? disc : origUnit > unitPrice ? Math.round((1 - unitPrice / origUnit) * 100) : 0;

                return (
                  <article
                    className="slk-cart-row slk-card"
                    key={`${item.id}-${item.selectedSize || ''}-${item.selectedColor || ''}`}
                    data-slk-item
                  >
                    <Link to={`/product/${item.id}`} className="slk-cart-thumb">
                      <img
                        src={item.thumbnail || item.images?.[0]}
                        alt={item.title}
                        loading="lazy"
                        onError={e => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getFallbackImage();
                        }}
                      />
                    </Link>

                    <div className="slk-cart-info">
                      <span className="slk-cart-meta-brand">{item.brand || 'SLICKO Select'}</span>
                      <Link to={`/product/${item.id}`} className="slk-cart-meta-title">
                        {item.title}
                      </Link>
                      <div className="slk-cart-attrs">
                        {item.selectedSize && <span>Size: {item.selectedSize}</span>}
                        {item.selectedColor && <span>Color: {item.selectedColor}</span>}
                        {!item.selectedSize && !item.selectedColor && <span>Ready to dispatch</span>}
                      </div>
                    </div>

                    <div className="slk-cart-stepper">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${item.title}`}
                      >
                        <Minus size={13} />
                      </button>
                      <b>{item.quantity}</b>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item, item.quantity + 1)}
                        aria-label={`Increase quantity for ${item.title}`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="slk-cart-price-col">
                      <span className="slk-cart-price-now">{money(unitPrice * item.quantity)}</span>
                      {pct > 0 && (
                        <span className="slk-cart-price-sub">
                          <del>{money(origUnit * item.quantity)}</del>
                          <span>-{pct}%</span>
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="slk-cart-del"
                      onClick={() => removeFromCart(item)}
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </article>
                );
              })}
            </section>

            <section className="slk-promo-card" data-slk-reveal>
              <div className="slk-promo-title">
                <Tag size={16} />
                <span>Have a Promo Code?</span>
              </div>
              <form
                className="slk-promo-form"
                onSubmit={e => {
                  e.preventDefault();
                  setCoupon(code.trim().toUpperCase());
                }}
              >
                <input
                  placeholder="Enter code (e.g. SLICKO10)"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  aria-label="Promo code"
                />
                <button type="submit">{t.valid ? 'Applied' : 'Apply'}</button>
              </form>
              <small
                style={{
                  display: 'block',
                  marginTop: 8,
                  fontSize: 12,
                  color: coupon && !t.valid ? '#D93025' : 'var(--slk-text-muted)',
                }}
              >
                {t.message || 'Available codes: SLICKO10, WELCOME200, FREESHIP'}
              </small>
            </section>

            <section className="slk-summary-card" data-slk-reveal>
              <h3>Order Summary</h3>
              <div className="slk-sum-line">
                <span>Subtotal ({totalItems} {totalItems === 1 ? 'Item' : 'Items'})</span>
                <b>{money(t.subtotal)}</b>
              </div>
              {t.discount > 0 && (
                <div className="slk-sum-line is-green">
                  <span>Discount</span>
                  <b>− {money(t.discount)}</b>
                </div>
              )}
              <div className="slk-sum-line is-green">
                <span>Delivery</span>
                <b>{t.shipping ? money(t.shipping) : 'Free'}</b>
              </div>

              <div className="slk-sum-total">
                <span>Total Amount</span>
                <b>{money(t.total)}</b>
              </div>

              <button
                type="button"
                className="slk-cart-checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout <ArrowRight size={17} />
              </button>
            </section>
          </>
        )}
      </div>

      {confirmClear && (
        <ConfirmModal
          title="Remove all items?"
          text="This will empty your shopping bag. Items saved in your wishlist will remain intact."
          confirmLabel="Remove All"
          onConfirm={handleClearAll}
          onCancel={() => setConfirmClear(false)}
        />
      )}
    </main>
  );
}
