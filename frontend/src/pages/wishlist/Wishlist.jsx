import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { useStore } from '../../context/StoreContext';
import './Wishlist.css';

export default function Wishlist() {
  const { wishlist, toggleWishlist } = useStore();

  return (
    <main className="page-shell wishlist-page">
      <section className="wishlist-hero" aria-labelledby="wishlist-heading">
        <div className="wishlist-hero-copy">
          <span className="wishlist-kicker"><Sparkles size={13} /> YOUR PERSONAL STYLE EDIT</span>
          <h1 id="wishlist-heading">The pieces<br />you <em>love.</em></h1>
          <p>A little inspiration, saved for whenever you’re ready.</p>
        </div>
        <div className="wishlist-hero-art" aria-hidden="true">
          <span className="wishlist-orbit wishlist-orbit-one" />
          <span className="wishlist-orbit wishlist-orbit-two" />
          <div className="wishlist-heart-mark"><Heart size={43} strokeWidth={1.15} /></div>
          <span className="wishlist-art-caption">SAVED WITH LOVE · SLICKO</span>
        </div>
        <div className="wishlist-count-card">
          <span className="wishlist-count-number">{String(wishlist.length).padStart(2, '0')}</span>
          <span className="wishlist-count-label">SAVED<br />PIECES</span>
        </div>
      </section>

      <div className="wishlist-toolbar">
        <div>
          <span className="wishlist-section-kicker">YOUR COLLECTION</span>
          <h2>Saved favourites <span>({wishlist.length})</span></h2>
        </div>
        {wishlist.length > 0 && (
          <Link className="wishlist-continue" to="/shop">CONTINUE EXPLORING <ArrowRight size={15} /></Link>
        )}
      </div>

      {wishlist.length ? (
        <div className="product-grid wishlist-grid">
          {wishlist.map((product, index) => (
            <article className="wishlist-item" key={product.id} style={{ '--wish-index': index }}>
              <ProductCard product={product} />
              <button
                className="remove-wish"
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label={`Remove ${product.title} from wishlist`}
              >
                <Heart size={13} fill="currentColor" /> REMOVE FROM SAVED
              </button>
            </article>
          ))}
        </div>
      ) : (
        <div className="wishlist-empty">
          <div className="wishlist-empty-icon"><Heart size={34} strokeWidth={1.2} /></div>
          <span className="wishlist-section-kicker">A SPACE FOR YOUR NEXT FAVOURITE</span>
          <h2>Nothing saved. <em>Yet.</em></h2>
          <p>When something catches your eye, tap the heart and it’ll be waiting here.</p>
          <Link className="wishlist-explore-btn" to="/shop">EXPLORE THE COLLECTIONS <ArrowRight size={16} /></Link>
        </div>
      )}

      <div className="wishlist-bottom-note"><span /> GOOD STYLE IS WORTH SAVING <span /></div>
    </main>
  );
}
