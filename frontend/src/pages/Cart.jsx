import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { Empty, ErrorBox } from '../components/States';
import { money } from '../components/ProductCard';
import { PLACEHOLDER } from '../images';

export default function Cart() {
  const { cart, setQty, removeLine, subtotal, delivery, busy, error, refresh } = useShop();
  const { isAuthed } = useAuth();
  return (
    <section className="wrap section">
      <h1 className="h-page">Shopping Cart</h1>
      {error && <ErrorBox message={error} onRetry={refresh} />}
      {!isAuthed ? <Empty title="Sign in to view your cart" text="Your cart is saved to your account."><Link className="btn btn-primary" to="/login" state={{ from: '/cart' }}>Sign In</Link></Empty>
        : !cart.length && !error ? <Empty title="Your cart is empty" text="Add something you love."><Link className="btn btn-primary" to="/new-arrivals">Continue Shopping</Link></Empty>
        : cart.length > 0 && (
          <div className="cart-grid">
            <div className="list">{cart.map(i => (
              <div className="row" key={i.lineId}>
                <Link to={`/product/${i.product.id}`}><img src={i.product.image || PLACEHOLDER} alt={i.product.title} /></Link>
                <div className="row-main"><h3>{i.product.title}</h3>{i.size && <span className="muted">Size: {i.size}</span>}<strong>{money(i.product.price)}</strong></div>
                <div className="row-actions">
                  <div className="qty"><button aria-label="Decrease" disabled={busy} onClick={() => setQty(i.lineId, i.quantity - 1)}><Minus size={14} /></button><span>{i.quantity}</span><button aria-label="Increase" disabled={busy} onClick={() => setQty(i.lineId, i.quantity + 1)}><Plus size={14} /></button></div>
                  <b>{money(i.product.price * i.quantity)}</b>
                  <button className="btn btn-ghost sm" disabled={busy} onClick={() => removeLine(i.lineId)}><Trash2 size={15} /> Remove</button>
                </div>
              </div>))}</div>
            <aside className="summary">
              <h3>Order Summary</h3>
              <div><span>Subtotal</span><b>{money(subtotal)}</b></div>
              <div><span>Delivery</span><b>{delivery ? money(delivery) : 'Free'}</b></div>
              <div className="total"><span>Total</span><b>{money(subtotal + delivery)}</b></div>
              <Link className="btn btn-primary full lg" to="/checkout">Proceed to Checkout</Link>
              <Link className="btn btn-ghost full" to="/new-arrivals">Continue Shopping</Link>
            </aside>
          </div>)}
    </section>
  );
}
