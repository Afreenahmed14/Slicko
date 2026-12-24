import { useNavigate } from 'react-router-dom';
import { reels as reelsApi } from '../../api/services';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Bookmark, Heart, Play, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCatalog, LoadingState } from '../shared/CatalogShared';
import { money } from '../../utils';
import { gsap, initInnerPageMotion } from '../../utils/gsapAnimations';
import { searchVideos, TOPICS } from '../../utils/pixabay';
import './Reels.css';

const REEL_TABS = [
  { id: 'for-you', label: 'For You' },
  { id: 'trending', label: 'Trending' },
  { id: 'new-in', label: 'New In' },
  { id: 'style-tips', label: 'Style Tips' },
  { id: 'brands', label: 'Brands' },
];

const REEL_SEEDS = [
  {
    id: 'mixkit-woman-camaro', sourcePage: 'https://mixkit.co/free-stock-video/stylish-woman-leaning-in-a-camaro-44556/',
    title: 'After-Hours Leather Look', creator: '@mixkit · women', category: 'trending',
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=800&q=85',
    department: "Women's Clothing", match: [/leather/i, /jacket/i, /\btop\b/i],
  },
  {
    id: 'mixkit-winter-woman', sourcePage: 'https://mixkit.co/free-stock-video/winter-fashion-cold-looking-woman-concept-video-39874/',
    title: 'Winter Fashion Edit', creator: '@mixkit · women', category: 'new-in',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=85',
    department: "Women's Clothing", match: [/coat/i, /jacket/i],
  },
  {
    id: 'mixkit-indian-model', sourcePage: 'https://mixkit.co/free-stock-video/beautiful-indian-model-posing-101456/',
    title: 'Indian Editorial Glam', creator: '@mixkit · women', category: 'style-tips',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85',
    department: "Women's Clothing", match: [/\bdress\b/i, /dresses/i],
  },
  {
    id: 'mixkit-indian-vertical', sourcePage: 'https://mixkit.co/free-stock-video/vertical-shot-of-indian-model-101453/',
    title: 'Modern Indian Style', creator: '@mixkit · women', category: 'trending',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e4?auto=format&fit=crop&w=800&q=85',
    department: "Women's Clothing", match: [/saree|kurta|ethnic/i, /dresses/i],
  },
  {
    id: 'mixkit-mens-western', sourcePage: 'https://mixkit.co/free-stock-video/male-model-in-western-fashion-101651/',
    title: 'Modern Menswear Fit', creator: '@mixkit · men', category: 'new-in',
    image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=85',
    department: "Men's Clothing", match: [/\bshirt/i],
  },
  {
    id: 'mixkit-mens-confident', sourcePage: 'https://mixkit.co/free-stock-video/confident-western-fashion-model-101628/',
    title: 'Menswear Confidence', creator: '@mixkit · men', category: 'style-tips',
    image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=800&q=85',
    department: "Men's Clothing", match: [/jacket/i, /\bshirt/i],
  },
  {
    id: 'mixkit-mens-vintage', sourcePage: 'https://mixkit.co/free-stock-video/young-man-modeling-with-old-fashion-style-clothes-41490/',
    title: 'Classic Menswear Walk', creator: '@mixkit · men', category: 'brands',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=85',
    department: "Men's Clothing", match: [/blazer|coat|suit\b/i, /jacket/i, /\bshirt/i],
  },
  {
    id: 'mixkit-bag-green', sourcePage: 'https://mixkit.co/free-stock-video/woman-walking-with-a-green-bag-25924/',
    title: 'The Everyday Statement Bag', creator: '@mixkit · bags', category: 'trending',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=85',
    department: "Bags & Luggage", match: [/handbag|tote|shoulder/i, /bag/i],
  },
  {
    id: 'mixkit-bag-studio', sourcePage: 'https://mixkit.co/free-stock-video/woman-taking-pictures-of-a-bag-44110/',
    title: 'Bag Studio Edit', creator: '@mixkit · bags', category: 'brands',
    image: 'https://images.unsplash.com/photo-1590870489-7a4c4f5e4e4a?auto=format&fit=crop&w=800&q=85',
    department: "Bags & Luggage", match: [/handbag|clutch|crossbody/i, /bag/i],
  },
  {
    id: 'mixkit-shoes-men', sourcePage: 'https://mixkit.co/free-stock-video/men-in-different-shoes-24804/',
    title: 'Menswear Shoe Rotation', creator: '@mixkit · footwear', category: 'style-tips',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=85',
    department: "Footwear & Shoes", match: [/^men's shoes/i, /loafer/i, /casual|trainer/i],
  },
  {
    id: 'mixkit-shoes-sneakers', sourcePage: 'https://mixkit.co/free-stock-video/sneakers/',
    title: 'Sneaker Culture', creator: '@mixkit · footwear', category: 'trending',
    image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=800&q=85',
    department: "Footwear & Shoes", match: [/sneaker|trainer/i],
  },
];

// Mixkit pages cannot be embedded. Their downloadable MP4 files use the
// `mixkit-` prefix; the previous implementation omitted it, producing 404s.
function videoSources(reel) {
  if (reel?.videoUrl) return [reel.videoUrl];
  if (!reel?.sourcePage) return [];
  const videoId = reel.sourcePage.match(/-(\d+)\/?(?:\?.*)?$/)?.[1];
  if (!videoId) return [];
  // Mixkit's stable media URL format is /videos/{id}/{id}-{quality}.mp4.
  // Use 720p first for quick playback, then smaller/larger renditions as fallback.
  return ['720', '360', '1080'].map(quality =>
    `https://assets.mixkit.co/videos/${videoId}/${videoId}-${quality}.mp4`
  );
}

// Pexels offers a video-search API. Add VITE_PEXELS_API_KEY to .env to enable
// live fashion-video results. The page remains usable with the Mixkit fallback.
async function fetchFashionReels() {
  const tabs = ['trending', 'new-in', 'style-tips', 'brands'];
  const titles = { "Women's Clothing": "Women's Dress Edit", "Men's Clothing": "Men's Style Edit", 'Bags & Luggage': 'Bag Edit', 'Footwear & Shoes': 'Shoe Edit', Watches: 'Accessory Edit' };
  const results = await Promise.allSettled(Object.entries(TOPICS).map(async ([department, word]) =>
    (await searchVideos(word)).slice(0, 3).map((v, i) => ({
      id: `px-${v.id}`, title: `${titles[department]} ${i + 1}`, creator: `${v.user} · Pixabay`,
      image: v.videos.medium.thumbnail, videoUrl: v.videos.medium.url, sourcePage: v.pageURL,
      department, match: [/./],
    }))
  ));
  return results.flatMap(r => (r.status === 'fulfilled' ? r.value : [])).map((reel, i) => ({ ...reel, category: tabs[i % 4] }));
}

function ReelPlayer({ reel }) {
  const sources = videoSources(reel);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const attemptPlay = async () => {
      try { await video.play(); setPlaying(true); }
      catch { setPlaying(false); }
    };
    attemptPlay();
    return () => video.pause();
  }, [reel.id]);

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try { await video.play(); setPlaying(true); } catch { setPlaying(false); }
    } else { video.pause(); setPlaying(false); }
  };

  return (
    <div className="slk-mixkit-player">
      {!failed && sources.length > 0 ? (
        <video
          ref={videoRef}
          poster={reel.image}
          autoPlay
          muted
          loop
          playsInline
          controls
          preload="auto"
          onClick={togglePlayback}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
        >
          {sources.map(src => <source key={src} src={src} type="video/mp4" />)}
          Your browser does not support HTML video.
        </video>
      ) : (
        <div className="slk-reel-video-error">
          <img src={reel.image} alt={reel.title} />
          <p>Sorry, this clip could not be loaded. Try another reel.</p>
        </div>
      )}
      <a href={reel.sourcePage} target="_blank" rel="noreferrer">
        Video source ↗
      </a>
    </div>
  );
}

// Pick a product only from the reel's own department, trying each pattern in order.
// Match the product to the reel department and fall back only within that department.
function pickProduct(products, { department, match }) {
  const pool = products.filter(p => p.parentCategory === department);
  for (const pattern of match) {
    const hits = pool.filter(p => pattern.test(p.title || '') || pattern.test(p.category || ''));
    if (hits.length) return hits.find(p => /^[df]\d+$/.test(p.id)) || hits[0];
  }
  // Every reel still gets a tagged product from its own department, never another one.
  return pool[0] || null;
}

function readSet(key) {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch {
    return new Set();
  }
}

export default function Reels() {
  const { products, loading, error } = useCatalog();
  const { addToCart, user, notify } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('for-you');
  const [reelSeeds, setReelSeeds] = useState([]);
  const [liked, setLiked] = useState(() => readSet('slicko_reel_likes'));
  const [saved, setSaved] = useState(() => readSet('slicko_reel_saved'));
  const [activeReel, setActiveReel] = useState(null);
  const [addedFeedback, setAddedFeedback] = useState(null);
  const pageRef = useRef(null);
  const reelVideoRefs = useRef(new Map());

  useEffect(() => {
    let cancelled = false;
    reelsApi.list().then(rows => {
      if (cancelled) return;
      setReelSeeds(rows.map(r => ({
        id: r.id, title: r.title, videoUrl: r.videoUrl, sourcePage: r.videoUrl, image: r.imageUrl || r.products?.[0]?.imageUrl || '',
        creator: r.creator?.name || 'SLICKO', category: String(r.category || '').toLowerCase(), productId: r.products?.[0]?.id,
      })));
      setLiked(new Set(rows.filter(r => r.engagement?.liked).map(r => r.id)));
    }).catch(error => notify(error.message));
    return () => { cancelled = true; };
  }, []);

  // Play only the reel card currently under the pointer.
  const playReelPreview = async id => {
    reelVideoRefs.current.forEach((video, videoId) => {
      if (!video) return;
      if (videoId !== id) { video.pause(); video.currentTime = 0; }
    });
    const video = reelVideoRefs.current.get(id);
    if (!video) return;
    try { video.muted = true; await video.play(); }
    catch { /* Autoplay can be blocked by browser settings. */ }
  };

  const pauseReelPreview = id => {
    const video = reelVideoRefs.current.get(id);
    if (!video) return;
    video.pause();
    try { video.currentTime = 0; } catch { /* Ignore media reset errors. */ }
  };

  const enrichedReels = useMemo(() => {
    return reelSeeds.map(seed => ({ ...seed, product: products.find(p => p.id === seed.productId) }))
    .filter(r => tab === 'for-you' || r.category === tab);
  }, [products, tab, reelSeeds]);

  // Stop the page scrolling behind the pop-up, and close it with Esc.
  useEffect(() => {
    if (!activeReel) return undefined;
    const onKey = e => { if (e.key === 'Escape') setActiveReel(null); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [activeReel]);

  const toggleLike = (id, e) => {
    e?.stopPropagation();
    if (!user) { navigate('/login', { state: { from: '/reels' } }); return; }
    const on = !liked.has(id);
    const flip = value => setLiked(prev => { const next = new Set(prev); value ? next.add(id) : next.delete(id); return next; });
    flip(on);
    reelsApi.like(id, on).catch(err => { flip(!on); notify(err.message); });
  };

  const toggleSave = (id, e) => {
    e?.stopPropagation();
    setSaved(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      localStorage.setItem('slicko_reel_saved', JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const handleQuickAdd = (product, e) => {
    e?.stopPropagation();
    if (!product) return;
    addToCart(product, 1, product.sizes?.[0] || 'M');
    setAddedFeedback(product.id);
    setTimeout(() => setAddedFeedback(null), 1500);
  };

  React.useLayoutEffect(() => {
    if (loading) return;
    const ctx = gsap.context(() => initInnerPageMotion(pageRef.current), pageRef);
    return () => ctx.revert();
  }, [loading, tab]);

  return (
    <main className="slk-ref-page" ref={pageRef}>
      <section className="slk-ref-hero">
        <div className="slk-ref-hero-inner">
          <div className="slk-ref-hero-copy" data-slk-hero>
            <h1>Fashion Reels</h1>
            <p>Watch, discover & shop trending runway and street-style looks.</p>
          </div>
        </div>
        <div className="slk-ref-hero-media">
          <img
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=85"
            alt="SLICKO Fashion Reels"
          />
        </div>
      </section>

      <div className="slk-ref-container">
        <div className="slk-ref-chips-wrap">
          <div className="slk-ref-chips" role="tablist" aria-label="Reel categories">
            {REEL_TABS.map(item => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`slk-ref-chip${tab === item.id ? ' active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {loading || error ? (
          <LoadingState loading={loading} error={error} />
        ) : (
          <section className="slk-reels-grid" data-slk-stagger-group>
            {enrichedReels.map(reel => {
              const isLiked = liked.has(reel.id);
              const isSaved = saved.has(reel.id);
              return (
                <article
                  key={reel.id}
                  className="slk-reel-card"
                  data-slk-item
                  onClick={() => setActiveReel(reel)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') setActiveReel(reel);
                  }}
                >
                  <div
                    className="slk-reel-media"
                    onMouseEnter={() => playReelPreview(reel.id)}
                    onMouseLeave={() => pauseReelPreview(reel.id)}
                  >
                    <img className="slk-reel-poster" src={reel.image} alt={reel.title} loading="lazy" />
                    <video
                      ref={node => {
                        if (node) reelVideoRefs.current.set(reel.id, node);
                        else reelVideoRefs.current.delete(reel.id);
                      }}
                      poster={reel.image}
                      muted loop playsInline preload="metadata"
                      aria-label={`${reel.title} video preview`}
                      onError={e => { e.currentTarget.style.display = 'none'; }}
                    >
                      {videoSources(reel).map(src => <source key={src} src={src} type="video/mp4" />)}
                    </video>
                  </div>

                  <div className="slk-reel-top">
                    <span className="slk-reel-tag">{reel.creator}</span>
                    <button
                      type="button"
                      className={`slk-reel-save${isSaved ? ' active' : ''}`}
                      onClick={e => toggleSave(reel.id, e)}
                      aria-label={isSaved ? 'Unsave look' : 'Save look'}
                    >
                      <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="slk-reel-play" aria-hidden="true">
                    <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />
                  </div>

                  <div className="slk-reel-bottom">
                    <div className="slk-reel-meta">
                      <h3>{reel.title}</h3>
                      <p>{reel.product ? `${reel.product.brand || 'SLICKO'} · ${money(reel.product.price)}` : 'Editorial Lookbook'}</p>
                      <div className="slk-reel-actions">
                        <button
                          type="button"
                          className={`slk-reel-like${isLiked ? ' active' : ''}`}
                          onClick={e => toggleLike(reel.id, e)}
                        >
                          <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} />
                          {isLiked ? 'Liked' : 'Like'}
                        </button>
                      </div>
                    </div>
                    {reel.product && (
                      <Link className="slk-reel-product-peek" to={`/product/${reel.product.id}`} onClick={e => e.stopPropagation()}>
                        <img src={reel.product.thumbnail} alt={reel.product.title} loading="lazy" />
                        <span><small>SHOP THE LOOK</small><b>{reel.product.title}</b><em>{money(reel.product.price)}</em></span>
                      </Link>
                    )}
                    {reel.product && (
                      <button
                        type="button"
                        className="slk-reel-shop-btn"
                        aria-label={`Add ${reel.product.title} to bag`}
                        onClick={e => handleQuickAdd(reel.product, e)}
                        title={addedFeedback === reel.product.id ? 'Added to Bag' : 'Shop This Look'}
                      >
                        <ShoppingBag size={18} />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>

      {activeReel && createPortal(
        <div className="slk-reel-modal-backdrop" onClick={() => setActiveReel(null)} role="dialog" aria-modal="true">
          <div className="slk-reel-modal" onClick={e => e.stopPropagation()}>
            <div className="slk-reel-stage">
              <ReelPlayer key={activeReel.id} reel={activeReel} />
            </div>
            <div className="slk-reel-modal-info">
              <div>
                <div className="slk-reel-modal-head">
                  <div>
                    <small style={{ color: '#D8C2A8', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                      {activeReel.creator}
                    </small>
                    <h2>{activeReel.title}</h2>
                  </div>
                  <button
                    type="button"
                    className="slk-reel-close"
                    aria-label="Close look viewer"
                    onClick={() => setActiveReel(null)}
                  >
                    <X size={18} />
                  </button>
                </div>
                <p style={{ color: 'rgba(247,245,240,0.72)', fontSize: 13.5, lineHeight: 1.6, margin: '6px 0 20px' }}>
                  Watch the fashion clip, then add a matching featured piece directly to your bag.
                </p>

                {activeReel.product && (
                  <div className="slk-reel-tagged-card">
                    <img src={activeReel.product.thumbnail} alt={activeReel.product.title} />
                    <div className="slk-reel-tagged-meta">
                      <small>{activeReel.product.brand || 'SLICKO'}</small>
                      <b>{activeReel.product.title}</b>
                      <span className="slk-reel-tagged-price">{money(activeReel.product.price)}</span>
                    </div>
                  </div>
                )}
              </div>

              {activeReel.product && (
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => handleQuickAdd(activeReel.product)}
                  >
                    {addedFeedback === activeReel.product.id ? 'Added to Bag ✓' : 'Shop This Look'}
                  </button>
                  <Link
                    to={`/product/${activeReel.product.id}`}
                    className="btn btn-secondary"
                    style={{ flex: 1, textAlign: 'center' }}
                  >
                    View Product
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </main>
  );
}
