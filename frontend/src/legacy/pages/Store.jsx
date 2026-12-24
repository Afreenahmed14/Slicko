import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, Minus, Plus, ShieldCheck, Trash2, Mail, Phone, MessageCircle } from 'lucide-react';
import { categories } from '../components/Header';
import { useStore } from '../context/StoreContext';
import { createDemoOrder } from '../api';
import { COUPONS, SELLERS, addressLine, computeTotals, money, subcategoriesOf } from '../utils';
import { getProducts } from '../api';
import { AddressForm, SellerCard } from './Account';

/* ---------- Categories + Sellers (mobile tabs) ---------- */
export function CategoriesPage() {
  const [products, setProducts] = React.useState([]);
  React.useEffect(() => { getProducts().then(setProducts).catch(() => {}); }, []);
  return <main className="page-shell"><span className="eyebrow">SHOP BY</span><h1>All <em>categories.</em></h1>
    <div className="cat-list">{categories.map(c => <section className="cat-block" key={c}><Link className="cat-head" to={`/shop?category=${encodeURIComponent(c)}`}><b>{c}</b><ChevronRight size={18}/></Link>{subcategoriesOf(products, c).length > 0 && <div className="subcategory-chips">{subcategoriesOf(products, c).map(s => <Link key={s} to={`/shop?category=${encodeURIComponent(c)}&subcategory=${encodeURIComponent(s)}`}>{s}</Link>)}</div>}</section>)}</div></main>;
}
export function SellersPage() {
  return <main className="page-shell"><span className="eyebrow">TRUSTED BRANDS</span><h1>Our <em>sellers.</em></h1><div className="seller-list">{SELLERS.map(s => <SellerCard key={s.id} s={s}/>)}</div></main>;
}

/* ---------- Cart ---------- */
export function Cart() {
  const { cart, updateQuantity, removeFromCart, coupon, setCoupon } = useStore(); const navigate = useNavigate();
  const [code, setCode] = useState(coupon); const t = computeTotals(cart, coupon);
  return <main className="page-shell"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/> Shopping bag</div><div className="page-title-row"><div><span className="eyebrow">YOUR SELECTION</span><h1>Shopping <em>bag.</em></h1></div><span>{cart.length} ITEMS</span></div>
    {!cart.length ? <div className="empty-state"><div className="empty-icon">S</div><h2>Your bag is waiting.</h2><p>Discover something you'll love and make it yours.</p><Link className="btn btn-primary" to="/shop">START EXPLORING <ArrowRight size={15}/></Link></div> :
    <div className="cart-layout"><section className="cart-items">{cart.map(item => <article className="cart-line" key={`${item.id}-${item.selectedSize || ''}`}><img src={item.thumbnail || item.images?.[0]} alt={item.title} loading="lazy" decoding="async"/><div className="cart-line-info"><span className="product-brand">{item.brand || 'SLICKO SELECT'}</span><h3>{item.title}</h3><small>{item.selectedSize ? `Size: ${item.selectedSize} · ` : ''}In stock</small><div className="quantity-control"><button onClick={() => updateQuantity(item, item.quantity - 1)}><Minus size={13}/></button><b>{item.quantity}</b><button onClick={() => updateQuantity(item, item.quantity + 1)}><Plus size={13}/></button></div></div><div className="cart-line-price"><b>{money(item.price * item.quantity)}</b><button onClick={() => removeFromCart(item)}><Trash2 size={15}/> REMOVE</button></div></article>)}</section>
    <aside className="summary-card"><h3>ORDER SUMMARY</h3><form className="coupon-box" onSubmit={e => { e.preventDefault(); setCoupon(code.trim().toUpperCase()); }}><input placeholder="Enter promo code" value={code} onChange={e => setCode(e.target.value)}/><button>{t.valid ? 'APPLIED' : 'APPLY'}</button></form>
      <small className={`coupon-hint ${coupon && !t.valid ? 'bad' : ''}`}>{t.message || 'Try SLICKO10, WELCOME200 or FREESHIP.'} <Link to="/account/coupons">My coupons</Link></small>
      <div className="summary-row"><span>Subtotal</span><b>{money(t.subtotal)}</b></div><div className="summary-row"><span>Delivery</span><b>{t.shipping ? '₹99' : 'FREE'}</b></div>{t.discount > 0 && <div className="summary-row discount"><span>Voucher applied</span><b>− {money(t.discount)}</b></div>}
      <div className="summary-total"><span>Total</span><b>{money(t.total)}</b></div><button className="btn btn-primary full-btn" onClick={() => navigate('/checkout')}>PROCEED TO CHECKOUT <ArrowRight size={16}/></button><p className="secure-note"><ShieldCheck size={14}/> Secure checkout · Taxes included</p></aside></div>}</main>;
}

/* ---------- Checkout: saved addresses + payment options + voucher ---------- */
const PAYMENTS = ['Credit / Debit card', 'UPI', 'Net banking', 'Wallet', 'EMI / Installment', 'Cash on delivery'];
export function Checkout() {
  const { cart, coupon, setCoupon, placeOrder, user, addresses, saveAddress } = useStore(); const navigate = useNavigate();
  const def = addresses.find(a => a.isDefault) || addresses[0];
  const [addrId, setAddrId] = useState(def?.id || 'new'); const [guest, setGuest] = useState(null);
  const [payment, setPayment] = useState('UPI'); const [busy, setBusy] = useState(false); const [saveIt, setSaveIt] = useState(true); const [code, setCode] = useState(coupon);
  const t = computeTotals(cart, coupon);
  const chosen = addrId === 'new' ? guest : addresses.find(a => a.id === addrId);
  const place = () => {
    if (!chosen) return; setBusy(true);
    let a = chosen; if (addrId === 'new' && user && saveIt) { const list = saveAddress(chosen); a = list[list.length - 1] || chosen; }
    const order = createDemoOrder({ items: cart, total: t.total, discount: t.discount, coupon: t.valid ? coupon : '', customer: { name: a.name, email: user?.email || '', phone: a.phone }, address: addressLine(a), payment });
    const saved = placeOrder(order); setTimeout(() => navigate(`/order-success/${saved.id}`), 300);
  };
  return <main className="page-shell"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/> <Link to="/cart">Bag</Link><ChevronRight size={13}/> Checkout</div><div className="page-title-row"><div><span className="eyebrow">ALMOST YOURS</span><h1>Checkout & <em>payment.</em></h1></div><span><ShieldCheck size={15}/> SECURE CHECKOUT</span></div>
    {!cart.length ? <div className="empty-state"><h2>Your bag is empty.</h2><Link className="btn btn-primary" to="/shop">SHOP NOW</Link></div> :
    <div className="checkout-layout"><section className="checkout-main">
      <div className="checkout-card"><div className="checkout-step"><span>01</span><div><h3>Delivery address</h3><p>Where should we send your SLICKO order?</p></div></div>
        {addresses.map(a => <label key={a.id} className={`address-pick ${addrId === a.id ? 'picked' : ''}`}><input type="radio" name="addr" checked={addrId === a.id} onChange={() => setAddrId(a.id)}/><span><b>{a.name} <em className="address-type">{a.type}</em>{a.isDefault && <em className="address-default">DEFAULT</em>}</b><small>{addressLine(a)}</small><small>Mobile: {a.phone}</small></span></label>)}
        <label className={`address-pick ${addrId === 'new' ? 'picked' : ''}`}><input type="radio" name="addr" checked={addrId === 'new'} onChange={() => setAddrId('new')}/><span><b><Plus size={14}/> Add a new address</b></span></label>
        {addrId === 'new' && <div className="address-edit">{guest ? <p className="form-note"><Check size={15}/> Using: {guest.name}, {addressLine(guest)} <button type="button" className="text-link" onClick={() => setGuest(null)}>CHANGE</button></p> : <AddressForm initial={{ name: user?.name || '', phone: user?.phone || '', altPhone: '', pincode: '', state: '', city: '', house: '', area: '', landmark: '', type: 'Home', isDefault: !addresses.length }} onSave={setGuest} submitLabel="USE THIS ADDRESS"/>}{user && <label className="check-row"><input type="checkbox" checked={saveIt} onChange={e => setSaveIt(e.target.checked)}/> Save this address to my account</label>}</div>}
      </div>
      <div className="checkout-card"><div className="checkout-step"><span>02</span><div><h3>Payment options</h3><p>Please select a payment method.</p></div></div><div className="payment-options">{PAYMENTS.map(m => <label className={payment === m ? 'payment-selected' : ''} key={m}><input type="radio" name="payment" value={m} checked={payment === m} onChange={e => setPayment(e.target.value)}/><span>{m}</span>{payment === m && <Check size={16}/>}</label>)}</div><p className="demo-warning">Demo frontend only: selecting a method records your choice but does not process a real payment.</p></div>
    </section>
    <aside className="summary-card"><h3>ORDER SUMMARY · {cart.length} ITEMS</h3>{cart.map(p => <div className="checkout-product" key={`${p.id}-${p.selectedSize || ''}`}><img src={p.thumbnail || p.images?.[0]} alt={p.title} loading="lazy" decoding="async"/><div><b>{p.title}</b><small>Qty {p.quantity}{p.selectedSize ? ` · ${p.selectedSize}` : ''}</small></div><strong>{money(p.price * p.quantity)}</strong></div>)}
      <form className="coupon-box" onSubmit={e => { e.preventDefault(); setCoupon(code.trim().toUpperCase()); }}><input placeholder="Voucher code" value={code} onChange={e => setCode(e.target.value)}/><button>{t.valid ? 'APPLIED' : 'APPLY'}</button></form><small className={`coupon-hint ${coupon && !t.valid ? 'bad' : ''}`}>{t.message}</small>
      <div className="summary-row"><span>Price ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span><b>{money(t.subtotal)}</b></div><div className="summary-row"><span>Delivery fee</span><b>{t.shipping ? '₹99' : 'FREE'}</b></div>{t.discount > 0 && <div className="summary-row discount"><span>Voucher applied</span><b>− {money(t.discount)}</b></div>}
      <div className="summary-total"><span>Total price</span><b>{money(t.total)}</b></div>
      <button className="btn btn-primary full-btn" disabled={busy || !chosen} onClick={place}>{busy ? 'PLACING ORDER…' : `PLACE ORDER · ${money(t.total)}`} <ArrowRight size={16}/></button>{!chosen && <small className="coupon-hint bad">Choose or add a delivery address to continue.</small>}<p className="secure-note"><ShieldCheck size={14}/> Your details stay in this browser demo.</p></aside></div>}</main>;
}

/* ---------- FAQ + Help & contact ---------- */
const FAQS = [
  ['How to order a product?', 'Browse the collection, open a product, choose your size and add it to your bag. Continue to checkout, pick a delivery address and payment option, then place your order.'],
  ['How to confirm a product?', 'Once you place the order you see an order confirmation page, and it appears under My orders as "Accepted by the store".'],
  ['How to contact a seller?', 'Open Sellers from the bottom bar or menu to see each seller, follow them and view their products. For questions, use Help & contact.'],
  ["Can't check order status?", 'Go to My account → My orders and open the order to see its tracking ID, expected delivery date and every status step.'],
  ['Why was my order cancelled?', 'Orders can be cancelled by you before delivery from the order tracking page. A seller can also cancel if an item is out of stock.'],
  ['I want to cancel the order', 'Open My orders, select the order and choose Cancel order. This is available until the order is delivered.'],
  ['How do I return a product?', 'After an order is delivered, open it from My orders and choose Return items. Your request appears under My returns.'],
  ['What payment methods are available?', 'Cards, UPI, net banking, wallet, EMI and cash on delivery are shown at checkout. This frontend demo does not process real payments.'],
];
export function FAQ() {
  return <main className="page-shell"><span className="eyebrow">WE'RE HERE TO HELP</span><h1>Frequently asked <em>questions.</em></h1><div className="faq-list">{FAQS.map(([q, a]) => <details key={q}><summary>{q}<Plus size={16}/></summary><p>{a}</p></details>)}</div><p className="muted">Still stuck? <Link to="/help">Contact SLICKO support</Link></p></main>;
}
export function Help() {
  const [sent, setSent] = useState(false);
  return <main className="page-shell"><span className="eyebrow">HELP & CONTACT</span><h1>We're here <em>for you.</em></h1>
    <div className="contact-cards"><div><Mail/><b>Email</b><small>support@your-store.com</small></div><div><Phone/><b>Phone</b><small>+91 00000 00000</small></div><div><MessageCircle/><b>Hours</b><small>Mon–Sat, 9am–7pm IST</small></div></div>
    <p className="demo-warning">These contact details are placeholders. Replace them in src/pages/Store.jsx before publishing.</p>
    <form className="account-form wide-form" onSubmit={e => { e.preventDefault(); setSent(true); e.target.reset(); }}><label>Your email<input type="email" required/></label><label>How can we help?<textarea rows="4" required/></label><button className="btn btn-primary">SEND MESSAGE</button>{sent && <p className="form-note"><Check size={15}/> Thanks! In this demo the message is not sent anywhere. Connect a backend or email service to receive it.</p>}</form>
    <p><Link className="text-link" to="/faq">READ THE FAQ <ArrowRight size={14}/></Link></p></main>;
}
