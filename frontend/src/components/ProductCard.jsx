import React, { useState } from 'react';
import { Check, Heart, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { getFallbackImage } from '../api';

// Product card: opens details, toggles wishlist, swaps secondary gallery image on hover, and adds directly to bag.
export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const saved = wishlist.some(item => item.id === product.id);
  const primarySrc = product.thumbnail || product.images?.[0] || getFallbackImage();
  const isEditorial = Boolean(product.isBrandEdit || /images\.unsplash\.com/.test(primarySrc));

  const price = Math.round(Number(product.price || 0));
  const discountPct = Math.round(Number(product.discountPercentage || 0));
  const originalPrice =
    product.originalPrice && product.originalPrice > price
      ? Math.round(product.originalPrice)
      : discountPct > 0 && discountPct < 90
      ? Math.round(price / (1 - discountPct / 100))
      : Math.round(price * 1.25);
  const computedDiscount =
    discountPct > 0
      ? discountPct
      : originalPrice > price
      ? Math.round((1 - price / originalPrice) * 100)
      : 0;

  const handleQuickAdd = e => {
    e.preventDefault();
    e.stopPropagation();
    const ok = addToCart(product);
    if (ok !== false) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1600);
    }
  };

  return (
    <article className="product-card">
      <div className={`product-image-wrap ${isEditorial ? 'is-editorial' : 'is-studio'}`}>
        <Link to={`/product/${product.id}`} aria-label={product.title}>
          <img
            className="product-img-primary"
            src={primarySrc}
            alt={product.title}
            loading="lazy"
            decoding="async"
            onError={e => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = getFallbackImage();
            }}
          />
        </Link>

        {computedDiscount > 0 ? (
          <span className={`product-tag ${computedDiscount >= 20 ? 'is-hot' : ''}`}>
            -{computedDiscount}%
          </span>
        ) : (
          <span className="product-tag">NEW EDIT</span>
        )}

        <button
          type="button"
          className={`wish-btn ${saved ? 'is-saved' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
        >
          <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
        </button>

        <button
          type="button"
          className={`quick-add ${justAdded ? 'is-added' : ''}`}
          onClick={handleQuickAdd}
        >
          {justAdded ? (
            <>
              <Check size={14} /> Added to Bag
            </>
          ) : (
            <>
              <ShoppingBag size={14} /> Add to Bag
            </>
          )}
        </button>
      </div>

      <div className="product-info">
        <div className="product-meta-top">
          <span className="product-brand">{product.brand || 'SLICKO SELECT'}</span>
          {product.rating && (
            <span className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
              <Star size={11} fill="currentColor" /> {product.rating}
            </span>
          )}
        </div>
        <Link to={`/product/${product.id}`} className="product-title">
          {product.title}
        </Link>
        <div className="product-price">
          <b>₹{price.toLocaleString('en-IN')}</b>
          {originalPrice > price && (
            <del>₹{originalPrice.toLocaleString('en-IN')}</del>
          )}
          {computedDiscount > 0 && (
            <span className="product-save">{computedDiscount}% OFF</span>
          )}
        </div>
      </div>
    </article>
  );
}
