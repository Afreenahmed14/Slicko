import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { orders } from '../api/services';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { Empty } from '../components/States';
import { money } from '../components/ProductCard';

const F = [['fullName', 'Full name'], ['phone', 'Mobile number'], ['addressLine', 'Address'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']];

export default function Checkout() {
  const { cart, subtotal, delivery, refresh } = useShop();
  const { user } = useAuth();
  const nav = useNavigate();
  const [a, setA] = useState({ fullName: user?.name || '', phone: '', addressLine: '', city: '', state: '', pincode: '' });
  const [pay, setPay] = useState('COD');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  if (!cart.length) return <div className="wrap section"><Empty title="Nothing to check out" text="Your cart is empty."><Link className="btn btn-primary" to="/new-arrivals">Continue Shopping</Link></Empty></div>;

  const submit = async e => {
    e.preventDefault();
    if (lock.current) return;
    if (!/^\d{10}$/.test(a.phone)) return setErr('Enter a valid 10-digit mobile number.');
    if (!/^\d{6}$/.test(a.pincode)) return setErr('Enter a valid 6-digit pincode.');
    lock.current = true; setBusy(true); setErr('');
    try {
      const order = await orders.create({
        items: cart.map(i => ({ productId: i.product.id, quantity: i.quantity, ...(i.size ? { size: i.size } : {}) })),
        shippingAddress: a, paymentMethod: pay,
      });
      await refresh();
      nav('/orders', { state: { placed: order?._id || order?.id || true } });
    } catch (e2) { setErr(e2.message); lock.current = false; } finally { setBusy(false); }
  };

  return (
    <section className="wrap section">
      <h1 className="h-page">Checkout</h1>
      <form className="cart-grid" onSubmit={submit}>
        <div className="panel form-grid">
          <h3 className="span2">Delivery address</h3>
          {F.map(([k, l]) => <label key={k} className={k === 'addressLine' ? 'span2' : ''}>{l}<input required value={a[k]} onChange={e => setA({ ...a, [k]: e.target.value })} /></label>)}
          <h3 className="span2">Payment</h3>
          <label className="radio span2"><input type="radio" checked={pay === 'COD'} onChange={() => setPay('COD')} /> Cash on Delivery</label>
        </div>
        <aside className="summary">
          <h3>Order Summary</h3>
          {cart.map(i => <div key={i.lineId}><span>{i.product.title} × {i.quantity}</span><b>{money(i.product.price * i.quantity)}</b></div>)}
          <div><span>Subtotal</span><b>{money(subtotal)}</b></div>
          <div><span>Delivery</span><b>{delivery ? money(delivery) : 'Free'}</b></div>
          <div className="total"><span>Total</span><b>{money(subtotal + delivery)}</b></div>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn btn-primary full lg" disabled={busy}>{busy ? 'Placing order…' : 'Place Order'}</button>
        </aside>
      </form>
    </section>
  );
}
