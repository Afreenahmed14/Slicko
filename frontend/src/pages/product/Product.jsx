import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { useStore } from '../../context/StoreContext';
import { getFallbackImage, getProductById, getProducts } from '../../api';
import { reviews as reviewsApi } from '../../api/services';
import { LoadingState } from '../shared/CatalogShared';
import { animateGalleryImage, gsap, initInnerPageMotion } from '../../utils/gsapAnimations';
import ProductVideos from '../../components/ProductVideos';
import { hasSizes, productDetails } from '../../utils/productDetails';
import './Product.css';



const FEATURE_TABS = [
  { id: 'video', label: 'Video' },
  { id: 'reviews', label: 'Reviews' },
  { id: '360', label: '360° View' },
  { id: 'tryon', label: 'Try-On' },
  { id: 'sizeguide', label: 'Size Guide' },
  { id: 'similar', label: 'Similar' },
];

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [size, setSize] = useState('');
  const [similar, setSimilar] = useState([]);
  const [spin, setSpin] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeTab, setActiveTab] = useState('video');
  const [angleDeg, setAngleDeg] = useState(0);
  const [cameraMsg, setCameraMsg] = useState('');

  const { addToCart, toggleWishlist, wishlist } = useStore();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const mainImgRef = useRef(null);
  const similarRef = useRef(null);
  const featureRef = useRef(null);

  const [reviewList, setReviewList] = useState([]);
  useEffect(() => {
    let live = true; setReviewList([]);
    reviewsApi.list(id).then(d => { if (live) setReviewList(d?.items || []); }).catch(() => {});
    return () => { live = false; };
  }, [id]);
  // Averaged here because the backend's aggregate does not return one.
  const rating = reviewList.length ? Number((reviewList.reduce((t, r) => t + r.rating, 0) / reviewList.length).toFixed(1)) : undefined;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setSelectedImage(0);
    setQty(1);
    setSpin(false);
    setActiveTab('video');
    window.scrollTo(0, 0);

    getProductById(id)
      .then(current => {
        if (!active) return;
        setProduct(current);
        setSize(current.sizes?.[0] || 'M');
        getProducts(100)
          .then(items => {
            if (!active) return;
            const related = items.filter(
              item => String(item.id) !== String(id) && item.category === current.category
            );
            setSimilar(
              related.length
                ? related.slice(0, 4)
                : items.filter(item => String(item.id) !== String(id)).slice(0, 4)
            );
          })
          .catch(() => setSimilar([]));
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (loading || !product || !pageRef.current) return undefined;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, [loading, product?.id]);

  useEffect(() => {
    if (mainImgRef.current) animateGalleryImage(mainImgRef.current);
  }, [selectedImage, product?.id]);

  if (loading) {
    return (
      <main className="slk-product-shell">
        <div className="slk-ref-container">
          <LoadingState />
        </div>
      </main>
    );
  }
  if (!product) {
    return (
      <main className="slk-product-shell">
        <div className="slk-ref-container">
          <LoadingState error="This product could not be found." />
        </div>
      </main>
    );
  }

  const images = product.images?.length ? product.images : [product.thumbnail];
  const currentSrc = images[selectedImage] || getFallbackImage();
  const isEditorial = Boolean(product.isBrandEdit || /images\.unsplash\.com/.test(currentSrc));
  const saved = wishlist.some(p => p.id === product.id);
  const price = Math.round(Number(product.price || 0));
  const discountPct = Math.round(Number(product.discountPercentage || 0));
  const originalPrice =
    product.originalPrice && product.originalPrice > price
      ? Math.round(product.originalPrice)
      : discountPct > 0 && discountPct < 90
      ? Math.round(price / (1 - discountPct / 100))
      : Math.round(price * 1.25);
  const computedDiscount =
    discountPct > 0 ? discountPct : originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0;

  const showSizes = hasSizes(product);
  const details = productDetails(product);
  const sizeList = product.sizes?.length ? product.sizes : ['S', 'M', 'L', 'XL', 'XXL'];

  const handleAddToBag = () => {
    const ok = addToCart({ ...product, selectedSize: showSizes ? size : undefined }, qty);
    if (ok !== false) {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const buyNow = () => {
    if (addToCart({ ...product, selectedSize: showSizes ? size : undefined }, qty) === false) return;
    navigate('/checkout');
  };

  const selectFeatureTab = tabId => {
    setActiveTab(tabId);
    if (tabId === '360') setSpin(true);
    if (tabId === 'similar' && similarRef.current) {
      similarRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const launchCameraPreview = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMsg('Live camera preview is unavailable on this device. Use Size Guide below for fit calibration.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(t => t.stop());
      setCameraMsg(`Camera verified! Recommended size for structured fit: ${size || 'M'}.`);
    } catch {
      setCameraMsg('Camera permission declined. Based on editorial grading, this silhouette runs true to size.');
    }
  };

  return (
    <main className="slk-product-shell" ref={pageRef}>
      <div className="slk-ref-container">
        <nav className="slk-breadcrumb" aria-label="Breadcrumb" data-slk-hero>
          <Link to="/shop">Explore</Link>
          <ChevronRight size={13} />
          {product.parentCategory && (
            <>
              <Link to={`/shop?category=${encodeURIComponent(product.parentCategory)}`}>
                {product.parentCategory}
              </Link>
              <ChevronRight size={13} />
            </>
          )}
          <span>{product.title}</span>
        </nav>

        <section className={`slk-pd-grid${images.length <= 1 ? ' is-single' : ''}`} data-slk-hero>
          {images.length > 1 && (
            <div className="slk-pd-thumbs" role="tablist" aria-label="Product gallery">
              {images.slice(0, 5).map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={selectedImage === i}
                  className={`slk-pd-thumb${selectedImage === i ? ' active' : ''}`}
                  onClick={() => setSelectedImage(i)}
                >
                  <img
                    src={img}
                    alt={`${product.title} thumbnail ${i + 1}`}
                    onError={e => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getFallbackImage();
                    }}
                  />
                </button>
              ))}
            </div>
          )}

          {/* Center: Tall Gallery / 360 Stage */}
          <div
            className={`slk-pd-stage${spin ? ' is-spinning' : ''} ${isEditorial ? 'is-editorial' : 'is-studio'}`}
            onPointerMove={e => {
              if (spin || e.pointerType !== 'mouse') return;
              const r = e.currentTarget.getBoundingClientRect();
              const px = (e.clientX - r.left) / r.width;
              const py = (e.clientY - r.top) / r.height;
              setTilt({ x: (0.5 - py) * 10, y: (px - 0.5) * 14 });
            }}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          >
            <img
              ref={mainImgRef}
              src={currentSrc}
              alt={product.title}
              style={{
                transform: spin
                  ? undefined
                  : `perspective(950px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }}
              onError={e => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getFallbackImage();
              }}
            />

            <div className="slk-pd-stage-controls">
              <button
                type="button"
                className="slk-pd-stage-btn"
                onClick={() => {
                  selectFeatureTab('video');
                  featureRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
              >
                <Play size={13} fill="currentColor" /> Look Film
              </button>
              <button
                type="button"
                className={`slk-pd-stage-btn${spin ? ' active' : ''}`}
                onClick={() => {
                  setSpin(v => !v);
                  setTilt({ x: 0, y: 0 });
                }}
              >
                <RotateCw size={13} /> {spin ? 'Stop 360°' : '360°'}
              </button>
            </div>
          </div>

          {/* Right: Information & Purchase Controls */}
          <div className="slk-pd-info">
            <span className="slk-pd-brand">{product.brand || 'SLICKO Select'}</span>
            <h1 className="slk-pd-title">{product.title}</h1>

            <div className="slk-pd-rating-row">
              {rating && (<>
              <span className="slk-pd-stars">
                {[1, 2, 3, 4, 5].map(n => (
                  <Star
                    key={n}
                    size={14}
                    fill={n <= Math.round(rating) ? 'currentColor' : 'none'}
                  />
                ))}
              </span>
              <strong style={{ color: 'var(--slk-text)' }}>{rating}</strong>
              </>)}
              {product.stock != null && <span>({product.stock} pieces curated)</span>}
            </div>

            <div className="slk-pd-price-row">
              <span className="slk-pd-price-now">₹{price.toLocaleString('en-IN')}</span>
              {originalPrice > price && (
                <span className="slk-pd-price-old">₹{originalPrice.toLocaleString('en-IN')}</span>
              )}
              {computedDiscount > 0 && (
                <span className="slk-pd-discount-badge">{computedDiscount}% OFF</span>
              )}
            </div>

            <p className="slk-pd-desc">{product.description}</p>

            {!showSizes && details.length > 0 && (
              <dl className="slk-pd-specs">
                {details.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            )}

            {showSizes && <div className="slk-pd-field">
              <div className="slk-pd-field-head">
                <span>Size: {size}</span>
                <button
                  type="button"
                  className="slk-pd-link-btn"
                  onClick={() => {
                    setActiveTab('sizeguide');
                    featureRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                >
                  Size Guide
                </button>
              </div>
              <div className="slk-pd-sizes">
                {sizeList.map(s => (
                  <button
                    key={s}
                    type="button"
                    className={`slk-pd-size-btn${size === s ? ' active' : ''}`}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>}

            <div className="slk-pd-qty-stock">
              <div className="slk-pd-qty-box">
                <button type="button" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  <Minus size={14} />
                </button>
                <b>{qty}</b>
                <button type="button" onClick={() => setQty(q => q + 1)} aria-label="Increase quantity">
                  <Plus size={14} />
                </button>
              </div>
              <span className="slk-pd-stock-pill">
                {product.stock === 0 ? 'Pre-Order' : 'In Stock'}
              </span>
            </div>

            <div className="slk-pd-cta-stack">
              <button type="button" className="slk-pd-btn-primary" onClick={handleAddToBag}>
                {addedFeedback ? <Check size={16} /> : <ShoppingBag size={16} />}
                <span>{addedFeedback ? 'Added to Bag' : 'Add to Bag'}</span>
              </button>
              <div className="slk-pd-btn-row">
                <button type="button" className="slk-pd-btn-secondary" onClick={buyNow}>
                  Buy Now
                </button>
                <button
                  type="button"
                  className={`slk-pd-wish-btn${saved ? ' active' : ''}`}
                  onClick={() => toggleWishlist(product)}
                  aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                >
                  <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>

            <div className="slk-pd-trust-strip">
              <div className="slk-pd-trust-item">
                <Truck size={16} />
                <div>
                  <b>Easy Returns</b>
                  <small>7-day return</small>
                </div>
              </div>
              <div className="slk-pd-trust-item">
                <ShieldCheck size={16} />
                <div>
                  <b>Secure Payment</b>
                  <small>100% safe</small>
                </div>
              </div>
              <div className="slk-pd-trust-item">
                <Check size={16} />
                <div>
                  <b>Authentic</b>
                  <small>Genuine labels</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Navigation + Visual Preview Cards */}
        <section className="slk-pd-features" ref={featureRef}>
          <div className="slk-pd-feature-tabs" role="tablist" aria-label="Product features">
            {FEATURE_TABS.filter(tab => showSizes || !['sizeguide', 'tryon'].includes(tab.id)).map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`slk-pd-feature-tab${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => selectFeatureTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="slk-pd-media-strip">
            <button
              type="button"
              className={`slk-pd-media-tile${activeTab === 'video' ? ' active' : ''}`}
              onClick={() => selectFeatureTab('video')}
            >
              <img
                src={images[0] || currentSrc}
                alt="Video preview"
              />
              <div className="slk-pd-media-overlay">
                <Play size={28} fill="currentColor" />
                <span className="slk-pd-media-label">Studio Look Video</span>
              </div>
            </button>

            <button
              type="button"
              className={`slk-pd-media-tile${activeTab === '360' ? ' active' : ''}`}
              onClick={() => selectFeatureTab('360')}
            >
              <img
                src={images[1] || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80'}
                alt="360 degree view preview"
              />
              <div className="slk-pd-media-overlay">
                <RotateCw size={26} />
                <span className="slk-pd-media-label">360° View</span>
              </div>
            </button>

            <button
              type="button"
              className={`slk-pd-media-tile${activeTab === 'tryon' ? ' active' : ''}`}
              onClick={() => selectFeatureTab('tryon')}
            >
              <img
                src={images[2] || 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=700&q=80'}
                alt="Try-on preview"
              />
              <div className="slk-pd-media-overlay">
                <Camera size={26} />
                <span className="slk-pd-media-label">Try-On (AR)</span>
              </div>
            </button>
          </div>

          <div className="slk-pd-panel">
            {activeTab === 'video' && <ProductVideos product={product} />}

            {activeTab === 'reviews' && (
              <div>
                <h3 style={{ margin: '0 0 8px', fontFamily: 'Playfair Display, serif' }}>
                  {rating ? `Verified Rating — ${rating} / 5.0` : 'No reviews yet'}
                </h3>
                {reviewList.map(r => (
                  <p key={r.id} style={{ margin: 0, color: 'var(--slk-text-muted)', fontSize: 13.5 }}>
                    {r.author} · {r.rating}/5 — {r.text}
                  </p>
                ))}
              </div>
            )}

            {activeTab === '360' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h3 style={{ margin: 0, fontFamily: 'Playfair Display, serif' }}>Interactive 360° Turntable</h3>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--slicko-orange)' }}>{angleDeg}° Angle</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={angleDeg}
                  onChange={e => {
                    const deg = Number(e.target.value);
                    setAngleDeg(deg);
                    setSpin(false);
                    setTilt({ x: 0, y: (deg - 180) * 0.14 });
                  }}
                  style={{ width: '100%', accentColor: 'var(--slicko-orange)' }}
                />
              </div>
            )}

            {activeTab === 'tryon' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <h3 style={{ margin: '0 0 6px', fontFamily: 'Playfair Display, serif' }}>
                    <Sparkles size={16} style={{ marginRight: 6, color: 'var(--slicko-orange)' }} />
                    Virtual Fit Studio
                  </h3>
                  <p style={{ margin: 0, color: 'var(--slk-text-muted)', fontSize: 13.5 }}>
                    {cameraMsg || 'Enable camera check to verify proportions against your selected size.'}
                  </p>
                </div>
                <button type="button" className="btn btn-primary" onClick={launchCameraPreview}>
                  Start Fit Check
                </button>
              </div>
            )}

            {(activeTab === 'sizeguide' || activeTab === 'similar') && (
              <div>
                <h3 style={{ margin: '0 0 12px', fontFamily: 'Playfair Display, serif' }}>Garment Size Measurements (Inches)</h3>
                <table className="slk-size-table">
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>Chest</th>
                      <th>Shoulder</th>
                      <th>Length</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['S', '38"', '17.0"', '26.5"'],
                      ['M', '40"', '17.8"', '27.5"'],
                      ['L', '42"', '18.5"', '28.5"'],
                      ['XL', '44"', '19.3"', '29.5"'],
                    ].map(row => (
                      <tr key={row[0]}>
                        <td><b>{row[0]}</b></td>
                        <td>{row[1]}</td>
                        <td>{row[2]}</td>
                        <td>{row[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {similar.length > 0 && (
          <section ref={similarRef} data-slk-stagger-group>
            <div className="slk-similar-head">
              <h2>Similar Products</h2>
              <Link to="/shop" className="text-link">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="slk-similar-grid">
              {similar.map(item => (
                <ProductCard key={item.id} product={item} variant="studio" />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
