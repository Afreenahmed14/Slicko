import React from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { getFallbackImage } from '../api';

// Product card: opens details, toggles wishlist and adds directly to the cart.
export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const saved = wishlist.some((item) => item.id === product.id);
  return <article className="product-card">
    <div className="product-image-wrap"><Link to={`/product/${product.id}`}><img src={product.thumbnail || product.images?.[0]} alt={product.title} loading="lazy" decoding="async" fetchPriority="low" width="600" height="750" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = getFallbackImage(); }}/></Link>
      <span className="product-tag">{product.discountPercentage ? `${Math.round(product.discountPercentage)}% OFF` : 'SLICKO EDIT'}</span>
      <button className={`wish-btn ${saved ? 'is-saved' : ''}`} onClick={() => toggleWishlist(product)} aria-label="Toggle wishlist"><Heart size={17} fill={saved ? 'currentColor' : 'none'}/></button>
      <button className="quick-add" onClick={() => addToCart(product)}><ShoppingBag size={15}/> ADD TO BAG</button>
    </div>
    <div className="product-info"><div className="product-brand">{product.brand || 'SLICKO SELECT'}</div><Link to={`/product/${product.id}`} className="product-title">{product.title}</Link><div className="product-price">₹{Math.round(product.price ).toLocaleString('en-IN')} <del>₹{Math.round(product.price  * 1.25).toLocaleString('en-IN')}</del></div><div className="product-rating"><Star size={12} fill="currentColor"/> {product.rating || '4.5'} <span>· Inclusive of all taxes</span></div></div>
  </article>;
}
