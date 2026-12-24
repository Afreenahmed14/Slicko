import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Gem, RotateCw, ShieldCheck, ShoppingBag, Truck, Sparkles } from 'lucide-react';
import { home } from '../../api/services';
import { useApi } from '../../api/useApi';
import { useShop } from '../../context/ShopContext';
import { usePrefersReduced } from '../../hooks/motion';
import { IMG, PLACEHOLDER } from '../../images';
import { money } from '../ProductCard';

const CATEGORY_TILES = [
  { name: 'Footwear', image: IMG.sneakers, tone: 'shoe', href: '/new-arrivals?category=Footwear', note: 'Find your next step' },
  { name: 'Bags', image: IMG.handbag, tone: 'bag', href: '/new-arrivals?category=Accessories', note: 'Carry your signature' },
  { name: 'Accessories', image: IMG.headphones, tone: 'audio', href: '/new-arrivals?category=Accessories', note: 'Details that define you' },
];

export default function PlatformHero() {
  const { data } = useApi('top-selling', home.bestSellers);
  const { addToCart, busy } = useShop();
  const navigate = useNavigate();
  const reduced = usePrefersReduced();
  const products = useMemo(() => (data || []).filter(p => p.image), [data]);
  const main = products[0] || null;
  const productImage = main?.image || IMG.sneakers;
  const productTitle = main?.title || 'Urban Runner';
  const productPrice = main?.price ?? 2499;
  const productHref = main?.id ? `/product/${main.id}` : '/new-arrivals';

  const addMain = () => {
    if (!main?.id) return navigate('/new-arrivals');
    if (main.sizes?.length) return navigate(productHref);
    addToCart(main, 1);
  };

  return (
    <>
      <section className={`platform-hero ${reduced ? 'motion-reduced' : ''}`} aria-label="SLICKO featured collection">
        <div className="platform-noise" aria-hidden="true" />
        <div className="platform-glow pg-one" aria-hidden="true" />
        <div className="platform-glow pg-two" aria-hidden="true" />
        <div className="platform-wrap">
          <div className="platform-copy">
            <span className="platform-eyebrow"><Sparkles size={13} /> THE NEW DIMENSION OF STYLE</span>
            <h1>STYLE,<br />IN <span>MOTION.</span></h1>
            <p>Discover fashion, footwear and essentials that move beyond the ordinary.</p>
            <div className="platform-actions">
              <Link className="platform-primary" to="/new-arrivals">EXPLORE COLLECTION <ArrowRight size={16} /></Link>
              <Link className="platform-secondary" to="/#collections">VIEW THE EDIT <ArrowUpRight size={15} /></Link>
            </div>
            <div className="platform-proof"><span><i /> Curated styles</span><span><i /> Made for every day</span></div>
          </div>

          <div className="platform-scene" aria-label="Featured products on a rotating platform">
            <div className="platform-halo halo-a" />
            <div className="platform-halo halo-b" />
            <div className="platform-orbit orbit-a" />
            <div className="platform-orbit orbit-b" />

            <Link to='/new-arrivals' className="platform-product platform-bag" aria-label='Explore bags'>
              <span className="product-light" />
              <img src={IMG.handbag} alt='Featured handbag' loading="eager" onError={e => { e.currentTarget.src = IMG.handbag; }} />
            </Link>
            <Link to='/new-arrivals' className="platform-product platform-audio" aria-label='Explore accessories'>
              <span className="product-light" />
              <img src={IMG.headphones} alt='Featured headphones' loading="eager" onError={e => { e.currentTarget.src = IMG.headphones; }} />
            </Link>
            <Link to={productHref} className="platform-product platform-main-product" aria-label={`View ${productTitle}`}>
              <span className="main-product-glow" />
              <img src={productImage} alt={productTitle} loading="eager" onError={e => { e.currentTarget.src = PLACEHOLDER; }} />
            </Link>

            <div className="platform-deck" aria-hidden="true">
              <div className="deck-top"><span className="deck-reflection" /></div>
              <div className="deck-mid" />
              <div className="deck-base" />
              <div className="deck-shadow" />
            </div>

            <div className="platform-product-card">
              <small>SLICKO EDITION</small>
              <strong>{productTitle}</strong>
              <b>{money(productPrice)}</b>
              <button type="button" onClick={addMain} disabled={busy || (main && !main.inStock)}><ShoppingBag size={13} /> ADD TO BAG</button>
            </div>
            <div className="platform-scene-caption"><span /> CURATED FOR YOUR EVERYDAY</div>
          </div>
        </div>
        <div className="platform-bottom-line" aria-hidden="true" />
      </section>

      <section className="platform-benefits" aria-label="Shopping benefits">
        <div><Truck size={17} /><span>Free delivery<small>On qualifying orders</small></span></div>
        <div><ShieldCheck size={17} /><span>Secure checkout<small>Protected payments</small></span></div>
        <div><RotateCw size={17} /><span>Easy returns<small>Hassle-free process</small></span></div>
        <div><Gem size={17} /><span>Premium picks<small>Styles worth keeping</small></span></div>
      </section>

      <section className="platform-edit wrap" id="collections">
        <div className="platform-edit-head"><div><span>THE SLICKO EDIT</span><h2>Find your <i>next favourite.</i></h2></div><Link to="/new-arrivals">Explore all <ArrowUpRight size={15} /></Link></div>
        <div className="platform-category-grid">
          {CATEGORY_TILES.map((tile, index) => <Link to={tile.href} className={`platform-category ${tile.tone}`} key={tile.name} style={{ '--tile-index': index }}>
            <img src={tile.image} alt="" loading="lazy" />
            <span className="category-shade" />
            <span className="category-copy"><small>{tile.note}</small><strong>{tile.name}</strong><i><ArrowUpRight size={17} /></i></span>
          </Link>)}
        </div>
      </section>
    </>
  );
}
