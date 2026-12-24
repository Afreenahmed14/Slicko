import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { Empty, ErrorBox } from '../components/States';
import { money } from '../components/ProductCard';
import { PLACEHOLDER } from '../images';

export default function Wishlist() {
  const { wish, removeWish, addToCart, busy, error, refresh } = useShop();
  const { isAuthed } = useAuth();
  return (
    <section className="wrap section">
      <h1 className="h-page">My Wishlist <small>({wish.length})</small></h1>
      {error && <ErrorBox message={error} onRetry={refresh} />}
      {!isAuthed ? <Empty title="Sign in to see your wishlist" text="Your saved items are stored on your account."><Link className="btn btn-primary" to="/login" state={{ from: '/wishlist' }}>Sign In</Link></Empty>
        : !wish.length && !error ? <Empty title="Your wishlist is empty" text="Tap the heart on any product to save it here."><Link className="btn btn-primary" to="/new-arrivals">Discover products</Link></Empty>
        : <div className="list">{wish.map(p => (
          <div className="row" key={p.id}>
            <Link to={`/product/${p.id}`}><img src={p.image || PLACEHOLDER} alt={p.title} /></Link>
            <div className="row-main"><Link to={`/product/${p.id}`}><h3>{p.title}</h3></Link>
              <div className="price"><strong>{money(p.price)}</strong>{p.discount > 0 && <s>{money(p.originalPrice)}</s>}</div>
              <span className={p.inStock ? 'ok' : 'no'}>{p.inStock ? 'In stock' : 'Out of stock'}</span></div>
            <div className="row-actions">
              {p.sizes.length
                ? <Link className="btn btn-primary sm" to={`/product/${p.id}`}>Select Size</Link>
                : <button className="btn btn-primary sm" disabled={busy || !p.inStock} onClick={() => addToCart(p, 1)}><ShoppingBag size={15} /> Add to Cart</button>}
              <button className="btn btn-ghost sm" disabled={busy} onClick={() => removeWish(p.id)}><Trash2 size={15} /> Remove</button>
            </div>
          </div>))}</div>}
    </section>
  );
}
