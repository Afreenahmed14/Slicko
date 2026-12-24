import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { useTilt } from '../../hooks/motion';
import { PLACEHOLDER } from '../../images';
import { money } from '../ProductCard';

// Premium product card: 3D tilt, image zoom, wishlist, quick add. Same cart/wishlist logic as ProductCard.
function ShowCard({ p, active = false }) {
  const { addToCart, toggleWish, wishIds, busy } = useShop();
  const nav = useNavigate();
  const tilt = useTilt(7);
  const liked = wishIds.has(p.id);
  const add = () => (p.sizes.length ? nav(`/product/${p.id}`) : addToCart(p, 1));
  return (
    <article className={`scard ${active ? 'active' : ''}`} {...tilt}>
      <div className="scard-3d">
        <Link to={`/product/${p.id}`} className="scard-img" aria-label={p.title}>
          <img src={p.image || PLACEHOLDER} alt={p.title} loading="lazy" decoding="async" width="400" height="500" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER; }} />
          {p.discount > 0 && <span className="tag tag-off">{p.discount}% OFF</span>}
          {!p.inStock && <span className="oos">Out of stock</span>}
          <i className="shine" aria-hidden="true" />
        </Link>
        <button className={`pcard-heart ${liked ? 'on' : ''}`} aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={liked} onClick={() => toggleWish(p)}><Heart size={16} fill={liked ? 'currentColor' : 'none'} /></button>
        <div className="scard-body">
          <div className="scard-meta">{p.brand && <small>{p.brand}</small>}{p.rating > 0 && <span className="rating"><Star size={11} fill="currentColor" /> <b>{Number(p.rating).toFixed(1)}</b></span>}</div>
          <Link to={`/product/${p.id}`}><h3>{p.title}</h3></Link>
          <div className="scard-price"><strong>{money(p.price)}</strong>{p.discount > 0 && <><s>{money(p.originalPrice)}</s><em>{p.discount}% OFF</em></>}</div>
          <button className="quick-add" disabled={busy || !p.inStock} onClick={add}><ShoppingBag size={15} />{p.sizes.length ? 'Select size' : 'Quick add'}</button>
        </div>
      </div>
    </article>
  );
}
export default React.memo(ShowCard);
