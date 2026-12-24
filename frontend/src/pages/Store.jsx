import './checkout/Checkout.css';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CreditCard,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Truck,
  Wallet,
} from 'lucide-react';
import { categories } from '../components/Header';
import { useStore } from '../context/StoreContext';
import { getFallbackImage, getProducts } from '../api';
import { isBackendId, orders as ordersApi } from '../api/services';
import { payForOrder } from '../api/razorpay';
import { COUPONS, SELLERS, addressLine, computeTotals, money, subcategoriesOf } from '../utils';
import { AddressForm, SellerCard } from './Account';
import { TILE, TILE_IMAGES } from './shared/CatalogShared';
import { gsap, initInnerPageMotion } from '../utils/gsapAnimations';
import { searchPhotos, TOPICS } from '../utils/pixabay';

/* ---------- Categories (Editorial Department Grid) ---------- */
export function CategoriesPage() {
  const [products, setProducts] = useState([]);
  const [covers, setCovers] = useState({});
  const pageRef = useRef(null);

  useEffect(() => {
    getProducts().then(setProducts).catch(() => {});
    // Pixabay photos for the departments listed in TOPICS; others keep their picture.
    Object.entries(TOPICS).forEach(([name, word]) => {
      searchPhotos(word)
        .then(hits => hits[0] && setCovers(prev => ({ ...prev, [name]: hits[0].webformatURL })))
        .catch(() => {});
    });
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => {
      initInnerPageMotion(pageRef.current);
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <main className="page-shell slk-page slk-categories-page" ref={pageRef}>
      <nav className="slk-breadcrumb" aria-label="Breadcrumb" data-slk-hero>
        <Link to="/">Home</Link>
        <ChevronRight size={13} />
        <span>All Departments</span>
      </nav>

      <header className="slk-editorial-head" data-slk-hero>
        <div>
          <span className="eyebrow">CURATED INDEX</span>
          <h1>
            All <em>departments.</em>
          </h1>
          <p>Browse every fashion, footwear, timepiece, beauty, and lifestyle edit across SLICKO.</p>
        </div>
        <div className="slk-head-badge">{categories.length} DEPARTMENTS</div>
      </header>

      <div className="slk-cat-grid" data-slk-stagger-group>
        {categories.map((c, idx) => {
          const subs = subcategoriesOf(products, c);
          const photo = covers[c] || TILE_IMAGES[String(TILE[c] || idx + 1)];
          return (
            <section className="cat-block slk-card" key={c} data-slk-item>
              <Link className="slk-cat-cover" to={`/shop?category=${encodeURIComponent(c)}`}>
                <img
                  src={photo}
                  alt={c}
                  loading="lazy"
                  onError={e => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getFallbackImage();
                  }}
                />
                <div className="slk-cat-scrim" aria-hidden="true" />
                <span className="slk-cat-idx">0{idx + 1 === 10 ? '' : ''}{idx + 1}</span>
                <div className="slk-cat-title">
                  <b>{c}</b>
                  <span>
                    Explore <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
              {subs.length > 0 && (
                <div className="subcategory-chips">
                  {subs.map(s => (
                    <Link
                      key={s}
                      to={`/shop?category=${encodeURIComponent(c)}&subcategory=${encodeURIComponent(s)}`}
                    >
                      {s}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}

/* ---------- Sellers / Brand Houses ---------- */
export function SellersPage() {
  const pageRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => {
      initInnerPageMotion(pageRef.current);
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <main className="page-shell slk-page slk-sellers-page" ref={pageRef}>
      <nav className="slk-breadcrumb" aria-label="Breadcrumb" data-slk-hero>
        <Link to="/">Home</Link>
        <ChevronRight size={13} />
        <span>Partner Houses</span>
      </nav>

      <header className="slk-editorial-head" data-slk-hero>
        <div>
          <span className="eyebrow">TRUSTED HOUSES & ATELIERS</span>
          <h1>
            Our <em>sellers.</em>
          </h1>
          <p>
            Follow independent Indian studios and curated specialty houses for early drops and seasonal edits.
          </p>
        </div>
        <div className="slk-head-badge">{SELLERS.length} VERIFIED STUDIOS</div>
      </header>

      <div className="seller-list" data-slk-stagger-group>
        {SELLERS.map(s => (
          <SellerCard key={s.id} s={s} />
        ))}
      </div>
    </main>
  );
}

/* ---------- Checkout: 4-step reference layout + saved addresses + payment options ---------- */
const PAYMENT_OPTIONS = [
  { label: 'UPI (PhonePe / GPay / Paytm)', desc: 'Instant approval via any UPI app', meta: 'UPI', icon: Smartphone },
  { label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay & Amex', meta: 'VISA · RuPay', icon: CreditCard },
  { label: 'Net Banking', desc: 'All major Indian banks supported', meta: 'Banks', icon: Landmark },
  { label: 'Cash on Delivery (COD)', desc: 'Pay at your doorstep upon arrival', meta: 'COD', icon: Truck },
];

export function Checkout() {
  const { cart, coupon, setCoupon, user, addresses, saveAddress, refreshCart, refreshOrders, addOrder, clearCart } = useStore();
  const navigate = useNavigate();
  const def = addresses.find(a => a.isDefault) || addresses[0];
  const [addrId, setAddrId] = useState(def?.id || 'new');
  const [editingAddr, setEditingAddr] = useState(null);
  const [guest, setGuest] = useState(null);
  const [deliveryMode, setDeliveryMode] = useState('standard');
  const [payment, setPayment] = useState(PAYMENT_OPTIONS[0].label);
  const [step, setStep] = useState(1);
  useEffect(() => { if (def?.id && addrId === 'new' && !guest) setAddrId(def.id); }, [def?.id]); // eslint-disable-line
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState('');
  const [pendingOrder, setPendingOrder] = useState(null); // order created but not yet paid
  const [summary, setSummary] = useState(null);
  const [code, setCode] = useState(coupon);
  const idem = useRef(null);
  const pageRef = useRef(null);

  // Live checkout = signed in + every bag item comes from the store catalogue (has a real product id).
  const live = !!user && cart.length > 0 && cart.every(i => isBackendId(i.id));
  const isCod = /COD|Cash on Delivery/i.test(payment);

  // GET /orders/checkout/summary — the server decides the payable amount, not the browser.
  const cartSig = cart.map(i => `${i.id}:${i.quantity}`).join('|');
  useEffect(() => {
    if (!live || addrId === 'new') { setSummary(null); return undefined; }
    let ok = true;
    ordersApi.summary(addrId).then(v => { if (ok) setSummary(v); }).catch(() => { if (ok) setSummary(null); });
    return () => { ok = false; };
  }, [live, cartSig, addrId]);

  const t = computeTotals(cart, coupon); // demo coupon maths: only used when the live summary is unavailable
  const num = v => (v === undefined || v === null || v === '' ? undefined : Number(v));
  const sub = (live ? num(summary?.subtotal ?? summary?.itemsTotal) : undefined) ?? t.subtotal;
  const discount = live ? num(summary?.discount) ?? 0 : t.discount;
  const deliveryCost = live ? num(summary?.shipping ?? summary?.shippingFee ?? summary?.deliveryFee) ?? 0 : deliveryMode === 'express' ? 99 : 0;
  const serverTotal = live ? num(summary?.total ?? summary?.grandTotal ?? summary?.totalAmount ?? summary?.payable) : undefined;
  const finalTotal = serverTotal ?? Math.max(0, sub - discount + deliveryCost);
  const chosen = addrId === 'new' ? guest : addresses.find(a => a.id === addrId);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, [cart.length === 0]);

  // POST /orders → (online only) POST /payments/orders/:id/razorpay → Razorpay → POST /payments/orders/:id/verify
  const place = async () => {
    if (!chosen || busy) return;
    if (!live) { navigate('/login', { state: { from: '/checkout' } }); return; }
    setBusy(true); setPayError('');
    try {
      let order = pendingOrder;
      if (!order) {
        let addressId = chosen.id;
        if (addrId === 'new') { // new address → POST /users/me/addresses first, the order references it by id
          const savedAddr = await saveAddress({ ...chosen, id: undefined });
          if (!savedAddr?.id) throw new Error('We could not save your delivery address. Please check the details and try again.');
          addressId = savedAddr.id;
        }
        // Same key for retries of the same checkout, so a double tap or flaky network cannot create two orders.
        const sig = `${addressId}|${isCod}|${cartSig}`;
        if (idem.current?.sig !== sig) idem.current = { sig, key: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}` };
        order = await ordersApi.create({ addressId, online: !isCod, saveAddress: false }, idem.current.key);
        setPendingOrder(order);
      }
      if (!isCod) {
        try { await payForOrder(order, user); } catch (e) {
          await Promise.allSettled([refreshOrders(), refreshCart()]);
          setPayError(e.cancelled ? `Payment was not completed. Your order is saved — press “Retry payment” to pay now.` : `${e.message} Your order is saved — press “Retry payment” to try again.`);
          setBusy(false);
          return;
        }
      }
      idem.current = null;
      await Promise.allSettled([refreshOrders(), refreshCart()]);
      navigate(`/order-success/${order.id}`);
    } catch (e) {
      setPayError(e.message);
      setBusy(false);
    }
  };

  return (
    <main className="slk-ref-page" ref={pageRef}>
      <div className="slk-checkout-wrap">
        <div className="slk-co-head" data-slk-hero>
          <h1>Checkout</h1>
        </div>

        {/* 4-Step Progress Stepper */}
        <div className="slk-co-stepper" data-slk-hero aria-label="Checkout steps">
          {[
            { num: 1, label: 'Address' },
            { num: 2, label: 'Delivery' },
            { num: 3, label: 'Payment' },
            { num: 4, label: 'Review' },
          ].map((s, idx) => (
            <React.Fragment key={s.num}>
              <button
                type="button"
                className={`slk-co-step${step === s.num ? ' active' : step > s.num ? ' done' : ''}`}
                onClick={() => setStep(s.num)}
              >
                <span className="slk-co-step-num">{s.num}</span>
                <span>{s.label}</span>
              </button>
              {idx < 3 && <i className="slk-co-step-line" aria-hidden="true" />}
            </React.Fragment>
          ))}
        </div>

        {!cart.length ? (
          <div className="empty-state" data-slk-hero>
            <div className="empty-icon">S</div>
            <h2>Your bag is empty</h2>
            <p>Add pieces from our collection before checking out.</p>
            <Link className="btn btn-primary" to="/shop">
              Shop Now <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="slk-co-grid">
            {/* Left Column */}
            <div className="slk-co-col">
              {/* Step 1: Delivery Address */}
              <section className="slk-co-card" data-slk-reveal>
                <div className="slk-co-card-head">
                  <h2 className="slk-co-card-title">
                    <MapPin size={17} /> Delivery Address
                  </h2>
                  <button
                    type="button"
                    className="slk-co-add-btn"
                    onClick={() => {
                      setEditingAddr(null);
                      setAddrId('new');
                      setStep(1);
                    }}
                  >
                    <Plus size={14} /> Add New
                  </button>
                </div>

                <div className="slk-co-radio-list">
                  {addresses.map(a => (
                    <div
                      key={a.id}
                      className={`slk-co-radio-card${addrId === a.id ? ' selected' : ''}`}
                      onClick={() => {
                        setAddrId(a.id);
                        setStep(Math.max(step, 2));
                      }}
                    >
                      <div className="slk-co-radio-left">
                        <input
                          type="radio"
                          name="addr"
                          checked={addrId === a.id}
                          onChange={() => {
                            setAddrId(a.id);
                            setStep(Math.max(step, 2));
                          }}
                        />
                        <div className="slk-co-radio-body">
                          <b>
                            {a.type || a.name}
                            {a.isDefault && <span className="slk-co-default-pill">Default</span>}
                          </b>
                          <small>{a.name} · {addressLine(a)}</small>
                          <small>Mobile: {a.phone}</small>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="slk-co-edit-btn"
                        onClick={e => {
                          e.stopPropagation();
                          setEditingAddr(a);
                          setAddrId(a.id);
                        }}
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>

                {editingAddr && (
                  <div className="address-edit" style={{ marginTop: 14 }}>
                    <AddressForm
                      initial={editingAddr}
                      onSave={updated => {
                        saveAddress(updated);
                        setEditingAddr(null);
                      }}
                      submitLabel="Save Changes"
                    />
                  </div>
                )}

                {addrId === 'new' && (
                  <div className="address-edit" style={{ marginTop: 14 }}>
                    {guest ? (
                      <p className="form-note">
                        <Check size={15} /> Using: {guest.name}, {addressLine(guest)}{' '}
                        <button type="button" className="text-link" onClick={() => setGuest(null)}>
                          Change
                        </button>
                      </p>
                    ) : (
                      <AddressForm
                        initial={{
                          name: user?.name || '',
                          phone: user?.phone || '',
                          altPhone: '',
                          pincode: '',
                          state: '',
                          city: '',
                          house: '',
                          area: '',
                          landmark: '',
                          type: 'Home',
                          isDefault: !addresses.length,
                        }}
                        onSave={val => {
                          setGuest(val);
                          setStep(Math.max(step, 2));
                        }}
                        submitLabel="Use This Address"
                      />
                    )}
                    {user && <small className="muted">This address is saved to your account.</small>}
                  </div>
                )}
              </section>

              {/* Step 2: Delivery Options */}
              <section className="slk-co-card" data-slk-reveal>
                <div className="slk-co-card-head">
                  <h2 className="slk-co-card-title">
                    <Truck size={17} /> Delivery Options
                  </h2>
                </div>
                <div className="slk-co-radio-list">
                  <label
                    className={`slk-co-radio-card${deliveryMode === 'standard' ? ' selected' : ''}`}
                    onClick={() => setStep(Math.max(step, 3))}
                  >
                    <div className="slk-co-radio-left">
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryMode === 'standard'}
                        onChange={() => setDeliveryMode('standard')}
                      />
                      <div className="slk-co-radio-body">
                        <b>Standard Delivery (3-5 Days)</b>
                      </div>
                    </div>
                    <strong style={{ color: 'var(--slicko-green)', fontSize: 13.5 }}>Free</strong>
                  </label>

                  {!live && (
                  <label
                    className={`slk-co-radio-card${deliveryMode === 'express' ? ' selected' : ''}`}
                    onClick={() => setStep(Math.max(step, 3))}
                  >
                    <div className="slk-co-radio-left">
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryMode === 'express'}
                        onChange={() => setDeliveryMode('express')}
                      />
                      <div className="slk-co-radio-body">
                        <b>Express Delivery (1-2 Days)</b>
                      </div>
                    </div>
                    <strong style={{ fontSize: 13.5 }}>₹99</strong>
                  </label>
                  )}
                </div>
              </section>

              {/* Step 3: Payment Method */}
              <section className="slk-co-card" data-slk-reveal>
                <div className="slk-co-card-head">
                  <h2 className="slk-co-card-title">
                    <CreditCard size={17} /> Payment Method
                  </h2>
                </div>
                <div className="slk-co-radio-list">
                  {PAYMENT_OPTIONS.map(({ label, desc, meta }) => (
                    <label
                      key={label}
                      className={`slk-co-radio-card${payment === label ? ' selected' : ''}`}
                      onClick={() => setStep(4)}
                    >
                      <div className="slk-co-radio-left">
                        <input
                          type="radio"
                          name="payment"
                          value={label}
                          checked={payment === label}
                          onChange={e => setPayment(e.target.value)}
                        />
                        <div className="slk-co-radio-body">
                          <b>{label}</b>
                          <small>{desc}</small>
                        </div>
                      </div>
                      <span className="slk-co-pay-meta">{meta}</span>
                    </label>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sticky Order Summary */}
            <aside className="slk-co-summary" data-slk-hero>
              <div className="slk-co-card">
                <h3 style={{ margin: '0 0 14px', fontSize: 16, fontWeight: 700 }}>Order Summary</h3>
                <div className="slk-co-items">
                  {cart.map(p => (
                    <div
                      className="slk-co-item"
                      key={`${p.id}-${p.selectedSize || ''}-${p.selectedColor || ''}`}
                    >
                      <img src={p.thumbnail || p.images?.[0]} alt={p.title} />
                      <div className="slk-co-item-copy">
                        <b>{p.title}</b>
                        <small>
                          {p.selectedSize ? `Size: ${p.selectedSize} · ` : ''}Qty: {p.quantity}
                        </small>
                      </div>
                      <span className="slk-co-item-price">{money(p.price * p.quantity)}</span>
                    </div>
                  ))}
                </div>

                {!live && (
                <form
                  className="slk-promo-form"
                  style={{ marginBottom: 14 }}
                  onSubmit={e => {
                    e.preventDefault();
                    setCoupon(code.trim().toUpperCase());
                  }}
                >
                  <input
                    placeholder="Promo code (e.g. SLICKO10)"
                    value={code}
                    onChange={e => setCode(e.target.value)}
                    aria-label="Voucher code"
                  />
                  <button type="submit">{t.valid ? 'Applied' : 'Apply'}</button>
                </form>
                )}

                <div className="slk-sum-line">
                  <span>Subtotal</span>
                  <b>{money(sub)}</b>
                </div>
                {discount > 0 && (
                  <div className="slk-sum-line is-green">
                    <span>Discount</span>
                    <b>− {money(discount)}</b>
                  </div>
                )}
                <div className="slk-sum-line is-green">
                  <span>Delivery</span>
                  <b>{deliveryCost ? money(deliveryCost) : 'Free'}</b>
                </div>

                <div className="slk-sum-total">
                  <span>Total</span>
                  <b>{money(finalTotal)}</b>
                </div>

                <button
                  type="button"
                  className="slk-cart-checkout-btn"
                  disabled={busy || !chosen}
                  onClick={place}
                >
                  {busy ? 'Please wait…' : pendingOrder && !isCod ? 'Retry payment' : 'Place Order'} <ArrowRight size={16} />
                </button>
                {payError && <p role="alert" className="slk-inline-error">{payError}</p>}
                {!chosen && (
                  <small style={{ display: 'block', marginTop: 8, color: '#D93025', fontSize: 12 }}>
                    Select or add a delivery address to place your order.
                  </small>
                )}
              </div>

              <div className="slk-co-secure-card">
                <ShieldCheck size={20} />
                <div>
                  <b>100% Secure Payment</b>
                  <span>Online payments are processed by Razorpay and verified by our server before your order is marked paid.</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

/* ---------- FAQ + Help & contact ---------- */
const FAQS = [
  ['Orders', 'How to order a product?', 'Browse the collection, open a product, choose your size and add it to your bag. Continue to checkout, pick a delivery address and payment option, then place your order.'],
  ['Orders', 'How to confirm a product?', 'Once you place the order you see an order confirmation page, and it appears under My orders as "Accepted by the store".'],
  ['Sellers', 'How to contact a seller?', 'Open Sellers from the navigation or mobile bar to view each verified house, follow them, and explore their curated products. For questions, use Help & contact.'],
  ['Tracking', "Can't check order status?", 'Go to My account → My orders and open any order to inspect its tracking ID, expected delivery date, and every live milestone.'],
  ['Returns & Cancellations', 'Why was my order cancelled?', 'Orders can be cancelled by you prior to delivery from the order tracking page. A seller may also cancel if an item becomes unavailable.'],
  ['Returns & Cancellations', 'I want to cancel the order', 'Open My orders, select the order and choose Cancel order. Cancellation remains available until delivery.'],
  ['Returns & Cancellations', 'How do I return a product?', 'Once an order is delivered, open it from My orders and choose Return items. Your pickup request appears under My returns.'],
  ['Payments', 'What payment methods are available?', 'Cards, UPI, net banking, wallet, EMI, and cash on delivery are supported at checkout. This frontend demo records your preference without real charges.'],
];

export function FAQ() {
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');
  const pageRef = useRef(null);

  const topics = ['All', 'Orders', 'Tracking', 'Returns & Cancellations', 'Payments', 'Sellers'];
  const items = useMemo(
    () =>
      FAQS.filter(
        ([cat, q, a]) =>
          (topic === 'All' || cat === topic) &&
          (!search.trim() || `${q} ${a}`.toLowerCase().includes(search.trim().toLowerCase()))
      ),
    [search, topic]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => {
      initInnerPageMotion(pageRef.current);
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <main className="page-shell slk-page slk-faq-page" ref={pageRef}>
      <nav className="slk-breadcrumb" aria-label="Breadcrumb" data-slk-hero>
        <Link to="/">Home</Link>
        <ChevronRight size={13} />
        <span>Help & FAQs</span>
      </nav>

      <header className="slk-editorial-head" data-slk-hero>
        <div>
          <span className="eyebrow">CLIENT CONCIERGE</span>
          <h1>
            Frequently asked <em>questions.</em>
          </h1>
          <p>Quick answers on orders, sizing, tracking, returns, and marketplace houses.</p>
        </div>
        <Link to="/help" className="slk-head-badge">
          CONTACT CONCIERGE <ArrowUpRight size={13} />
        </Link>
      </header>

      <div className="slk-faq-controls slk-card" data-slk-hero>
        <div className="slk-faq-search">
          <Search size={16} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search help articles (e.g. return, cancel, tracking)..."
            aria-label="Search FAQs"
          />
        </div>
        <div className="slk-faq-topics" role="tablist" aria-label="FAQ categories">
          {topics.map(t => (
            <button
              type="button"
              key={t}
              className={topic === t ? 'active' : ''}
              onClick={() => setTopic(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="faq-list slk-card" data-slk-reveal>
        {items.length ? (
          items.map(([cat, q, a]) => (
            <details key={q}>
              <summary>
                <span>
                  <small className="faq-cat-tag">{cat}</small>
                  {q}
                </span>
                <Plus size={16} className="faq-plus" />
              </summary>
              <p>{a}</p>
            </details>
          ))
        ) : (
          <div className="slk-faq-empty">
            <p>No help topics matched "{search}".</p>
            <button
              type="button"
              className="btn btn-outline small-btn"
              onClick={() => {
                setSearch('');
                setTopic('All');
              }}
            >
              Reset Search
            </button>
          </div>
        )}
      </div>

      <div className="slk-faq-footer" data-slk-reveal>
        <span>Still need personal assistance?</span>
        <Link className="btn btn-primary" to="/help">
          CONTACT SLICKO SUPPORT <ArrowRight size={15} />
        </Link>
      </div>
    </main>
  );
}

export function Help() {
  const [sent, setSent] = useState(false);
  const pageRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!pageRef.current) return undefined;
    const ctx = gsap.context(() => {
      initInnerPageMotion(pageRef.current);
    }, pageRef);
    return () => ctx.revert();
  }, []);

  return (
    <main className="page-shell slk-page slk-help-page" ref={pageRef}>
      <nav className="slk-breadcrumb" aria-label="Breadcrumb" data-slk-hero>
        <Link to="/">Home</Link>
        <ChevronRight size={13} />
        <span>Help & Contact</span>
      </nav>

      <header className="slk-editorial-head" data-slk-hero>
        <div>
          <span className="eyebrow">HELP & CONTACT</span>
          <h1>
            We're here <em>for you.</em>
          </h1>
          <p>Reach our SLICKO concierge desk for order inquiries, styling advice, or account assistance.</p>
        </div>
        <Link to="/faq" className="slk-head-badge">
          BROWSE FAQS <ArrowUpRight size={13} />
        </Link>
      </header>

      <div className="contact-cards" data-slk-stagger-group>
        <div className="slk-card" data-slk-item>
          <Mail size={22} />
          <b>Concierge Email</b>
          <small>support@your-store.com</small>
        </div>
        <div className="slk-card" data-slk-item>
          <Phone size={22} />
          <b>Client Desk</b>
          <small>+91 00000 00000</small>
        </div>
        <div className="slk-card" data-slk-item>
          <MessageCircle size={22} />
          <b>Atelier Hours</b>
          <small>Mon–Sat, 9am–7pm IST</small>
        </div>
      </div>

      <p className="demo-warning" data-slk-reveal>
        These contact details are placeholders. Replace them in src/pages/Store.jsx before publishing.
      </p>

      <form
        className="account-form wide-form slk-card slk-help-form"
        data-slk-reveal
        onSubmit={e => {
          e.preventDefault();
          setSent(true);
          e.target.reset();
        }}
      >
        <h3>Send a message to SLICKO</h3>
        <label>
          Your email
          <input type="email" placeholder="you@example.com" required />
        </label>
        <label>
          How can we help?
          <textarea rows="4" placeholder="Share your order ID or question..." required />
        </label>
        <div className="slk-help-actions">
          <button type="submit" className="btn btn-primary">
            SEND MESSAGE <ArrowRight size={15} />
          </button>
          <Link className="text-link" to="/faq">
            READ THE FAQ <ArrowRight size={14} />
          </Link>
        </div>
        {sent && (
          <p className="form-note" role="status">
            <Check size={15} /> Thanks! In this demo the message is not sent anywhere. Connect a backend or email service to receive it.
          </p>
        )}
      </form>
    </main>
  );
}
