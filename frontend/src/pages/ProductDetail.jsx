import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { products } from '../api/services';
import { useShop } from '../context/ShopContext';
import { Loading, ErrorBox } from '../components/States';
import { money } from '../components/ProductCard';
import { PLACEHOLDER } from '../images';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart, toggleWish, wishIds, busy } = useShop();
  const [p, setP] = useState(null); const [err, setErr] = useState(''); const [img, setImg] = useState(0);
  const [size, setSize] = useState(''); const [qty, setQty] = useState(1); const [tick, setTick] = useState(0);
  const [sizeErr, setSizeErr] = useState(false);
  useEffect(() => { setP(null); setErr(''); products.get(id).then(x => { setP(x); setImg(0); setSize(''); }).catch(e => setErr(e.message)); }, [id, tick]);
  if (err) return <div className="wrap section"><ErrorBox message={err} onRetry={() => setTick(t => t + 1)} /></div>;
  if (!p) return <div className="wrap section"><Loading /></div>;
  const liked = wishIds.has(p.id);
  const add = () => { if (p.sizes.length && !size) { setSizeErr(true); return; } addToCart(p, qty, size || undefined); };
  return (
    <section className="wrap section pd">
      <div className="pd-gallery">
        <img className="pd-main" src={p.images[img] || PLACEHOLDER} alt={p.title} onError={e => { e.currentTarget.src = PLACEHOLDER; }} />
        {p.images.length > 1 && <div className="thumbs">{p.images.map((s, i) => <button key={i} className={i === img ? 'on' : ''} onClick={() => setImg(i)}><img src={s} alt="" /></button>)}</div>}
      </div>
      <div className="pd-info">
        <Link to="/new-arrivals" className="muted">← Back to shop</Link>
        {p.brand && <small className="muted">{p.brand}</small>}
        <h1>{p.title}</h1>
        <div className="price lg"><strong>{money(p.price)}</strong>{p.discount > 0 && <><s>{money(p.originalPrice)}</s><em>{p.discount}% off</em></>}</div>
        <p>{p.description}</p>
        {p.sizes.length > 0 && <div><b>Size</b><div className="sizes">{p.sizes.map(s => <button key={s} className={s === size ? 'on' : ''} onClick={() => { setSize(s); setSizeErr(false); }}>{s}</button>)}</div>{sizeErr && <p className="err">Please select a size.</p>}</div>}
        <div className="qty"><button aria-label="Decrease" onClick={() => setQty(q => Math.max(1, q - 1))}>−</button><span>{qty}</span><button aria-label="Increase" onClick={() => setQty(q => q + 1)}>+</button></div>
        <div className="cta-row">
          <button className="btn btn-primary lg" disabled={busy || !p.inStock} onClick={add}><ShoppingBag size={18} />{p.inStock ? 'Add to Cart' : 'Out of stock'}</button>
          <button className="btn btn-outline lg" onClick={() => toggleWish(p)} aria-pressed={liked}><Heart size={18} fill={liked ? 'currentColor' : 'none'} />{liked ? 'Saved' : 'Wishlist'}</button>
        </div>
      </div>
    </section>
  );
}
