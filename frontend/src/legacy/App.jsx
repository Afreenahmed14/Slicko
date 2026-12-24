import React, { useEffect, useMemo, useState } from 'react';
import { Routes, Route, Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Minus, Plus, ShieldCheck, Truck, RotateCcw, Search, SlidersHorizontal, Trash2, PackageCheck, MapPin, CreditCard, Bell, Moon, Eye, EyeOff, Phone } from 'lucide-react';
import Header, { categories } from './components/Header';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import AccountLayout from './components/AccountLayout';
import { useStore } from './context/StoreContext';
import { ProfilePage, AddressesPage, OrdersPage, ReturnsPage, CouponsPage, PaymentsPage, PaymentHistoryPage, FollowingPage, NotificationsPage, SettingsPage, TrackOrder } from './pages/Account';
import { CategoriesPage, SellersPage, Cart, Checkout, FAQ, Help } from './pages/Store';
import BottomNav from './components/BottomNav';
import Login from './pages/Login';
import { inCategory, subcategoriesOf } from './utils';
import { getProducts, getProductById, searchProducts, createDemoOrder, getFallbackImage, BRAND_EDIT_GROUPS } from './api';

function useCatalog() {
  const [products, setProducts] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { getProducts().then(setProducts).catch(() => setError('We could not load the collection. Please check your internet connection and try again.')).finally(() => setLoading(false)); }, []);
  return { products, loading, error };
}
function LoadingState({ error }) { return <div className="state-panel">{error || 'Curating the collection for you…'}</div>; }


function BrandEditSection({title,subtitle,brands,products,department,id}){
  const [activeBrand,setActiveBrand]=useState(brands[0]||'');
  const selected=products.filter(p=>p.brand===activeBrand&&p.parentCategory===department&&p.isBrandEdit);
  return <section className="section brand-edit-section" id={id}>
    <div className="section-heading"><div><span className="eyebrow">THE SLICKO BRAND DIRECTORY</span><h2>{title}</h2><p>{subtitle}</p></div><Link className="text-link" to={`/shop?category=${encodeURIComponent(department)}`}>SHOP ALL <ArrowRight size={15}/></Link></div>
    <div className="brand-tabs" role="tablist" aria-label={`${typeof title==='string'?title:department} brands`}>{brands.map(name=><button key={name} role="tab" aria-selected={activeBrand===name} className={activeBrand===name?'active':''} onClick={()=>setActiveBrand(name)}>{name}</button>)}</div>
    <div className="brand-products-heading"><div><b>{activeBrand}</b><span> · 5 curated pieces</span></div><span>APPAREL · SIZE OPTIONS AVAILABLE</span></div>
    <div className="product-grid">{selected.map(p=><ProductCard key={p.id} product={p}/>)}</div>
  </section>;
}

const TILE = {"Men's Clothing":1,"Women's Clothing":2,'Watches':4,'Footwear & Shoes':5,'Bags & Luggage':6,'Beauty':7,'Home And Living':8,'WinterWear':9,'New Arrivals':10,'Luxe':11};
function Home() {
  const { products, loading, error } = useCatalog();
  const productPool = products.filter(p => p.thumbnail || p.images?.[0]);
  const pick = (test, fallback) => productPool.find(test)?.thumbnail || productPool.find(test)?.images?.[0] || fallback;
  const heroProducts = [
    { name: 'Signature handbag', image: pick(p => /bag|handbag/i.test(`${p.title} ${p.category}`), 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85'), className: 'hero-product-bag' },
    { name: 'Premium headphones', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85', className: 'hero-product-headphones' },
    { name: 'Everyday sneakers', image: pick(p => /shoe|sneaker/i.test(`${p.title} ${p.category}`), 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85'), className: 'hero-product-shoe' },
    { name: 'Luxury fragrance', image: pick(p => /fragrance|perfume/i.test(`${p.title} ${p.category}`), 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85'), className: 'hero-product-perfume' },
    { name: 'Smart watch', image: pick(p => /watch/i.test(`${p.title} ${p.category}`), 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85'), className: 'hero-product-watch' }
  ];
  const categoryTiles = [
    { title: 'Fashion', match: p => /clothing|dress|shirt|fashion|top/i.test(`${p.parentCategory} ${p.title}`), fallback: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=85' },
    { title: 'Accessories', match: p => /bag|watch|jewel|accessor/i.test(`${p.parentCategory} ${p.title} ${p.category}`), fallback: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=700&q=85' },
    { title: 'Beauty', match: p => /beauty|fragrance|skin|makeup/i.test(`${p.parentCategory} ${p.title}`), fallback: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=700&q=85' },
    { title: 'Footwear', match: p => /shoe|footwear|sneaker/i.test(`${p.parentCategory} ${p.title} ${p.category}`), fallback: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85' },
    { title: 'Home & Living', match: p => /home|furniture|decor/i.test(`${p.parentCategory} ${p.title}`), fallback: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=700&q=85' },
    { title: 'Electronics', match: p => /electronics|phone|watch|headphone/i.test(`${p.parentCategory} ${p.title} ${p.category}`), fallback: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=85' }
  ];


  return <main className="slicko-landing">
    <section className="slicko-hero">
      <div className="slicko-hero-copy">
        <span className="slicko-kicker">✦ &nbsp; Fashion · Lifestyle · More</span>
        <h1>Shop the<br/>Latest <em>Trends</em></h1>
        <p>Your one-stop destination for fashion, lifestyle<br className="desktop-break"/> and everyday essentials.</p>
        <div className="slicko-hero-actions"><Link className="slicko-primary-cta" to="/shop">♧ &nbsp; Start Shopping <ArrowRight size={19}/></Link><Link className="slicko-secondary-cta" to="/shop">▶ &nbsp; Watch How it Works</Link></div>
        <div className="slicko-trust-points"><span><Truck/> Fast Delivery</span><span><ShieldCheck/> Secure Payments</span><span><Phone/> 24/7 Support</span></div>
      </div>
      <div className="slicko-hero-visual" aria-label="Featured SLICKO products">
        <div className="slicko-orbit"/><div className="slicko-product-platform"/>
        <div className="slicko-brand-bag"><span>S</span></div>
        {heroProducts.map((item, i) => <div className={`slicko-hero-product ${item.className}`} key={item.name}><img src={item.image} alt={item.name} loading={i > 1 ? 'lazy' : 'eager'}/></div>)}
        <div className="slicko-discount-tag"><small>Up to</small><b>60%</b><strong>OFF</strong></div>
      </div>
    </section>
    <section className="slicko-category-row" aria-label="Shop featured departments">
      {categoryTiles.map((tile, i) => <Link className={`slicko-category-card slicko-category-${i+1}`} key={tile.title} to={`/shop?search=${encodeURIComponent(tile.title)}`}>
        <img src={productPool.find(tile.match)?.thumbnail || tile.fallback} alt={`${tile.title} collection`} loading="lazy"/><span>{tile.title}</span><i><ArrowRight size={17}/></i>
      </Link>)}
    </section>
    {loading && <div className="slicko-catalog-status">Loading the latest SLICKO collection…</div>}
    {error && <div className="slicko-catalog-status">{error}</div>}
  </main>;
}

function Shop() {
  const { products, loading, error } = useCatalog(); const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || ''); const [category, setCategory] = useState(params.get('category') || ''); const [subcategory, setSubcategory] = useState(params.get('subcategory') || ''); const [sort, setSort] = useState('featured'); const [maxPrice, setMaxPrice] = useState(100000); const [showFilters, setShowFilters] = useState(true);
  useEffect(()=>{setSearch(params.get('search') || '');setCategory(params.get('category') || '');setSubcategory(params.get('subcategory') || '')},[params]);
  const availableSubcategories = useMemo(()=>subcategoriesOf(products, category),[products,category]);
  const filtered = useMemo(()=>products.filter(p=>{
    const q=search.toLowerCase(); const text=`${p.title} ${p.description} ${p.category} ${p.parentCategory} ${p.subcategory}`.toLowerCase();
    const categoryMatch = inCategory(p, category);
    const subcategoryMatch = !subcategory || p.subcategory === subcategory;
    return categoryMatch && subcategoryMatch && (!q || text.includes(q)) && p.price<=maxPrice;
  }).sort((a,b)=>sort==='price-low'?a.price-b.price:sort==='price-high'?b.price-a.price:sort==='rating'?b.rating-a.rating:0),[products,search,category,subcategory,sort,maxPrice]);
  const chooseCategory = value => { setCategory(value); setSubcategory(''); };
  return <main className="page-shell"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/> Collections</div><div className="shop-heading"><div><span className="eyebrow">THE SLICKO COLLECTION</span><h1>{subcategory || category || 'Discover the edit'}<em>.</em></h1><p>{subcategory ? `Explore our ${subcategory.toLowerCase()} edit.` : 'Explore pieces selected for your every day and everything beyond.'}</p></div><div className="shop-count">{filtered.length} PRODUCTS</div></div>
    {availableSubcategories.length > 0 && <div className="subcategory-panel"><span className="subcategory-label">SHOP BY CATEGORY</span><div className="subcategory-chips"><button className={!subcategory?'active':''} onClick={()=>setSubcategory('')}>All {category}</button>{availableSubcategories.map(item=><button key={item} className={subcategory===item?'active':''} onClick={()=>setSubcategory(item)}>{item}</button>)}</div></div>}
    <div className="shop-toolbar"><button className="filter-toggle" onClick={()=>setShowFilters(!showFilters)}><SlidersHorizontal size={16}/> FILTERS</button><div className="shop-search"><Search size={15}/><input placeholder="Search this collection" value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Sort: Featured</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="rating">Top Rated</option></select></div>
    <div className="shop-layout">{showFilters&&<aside className="filters"><div className="filter-title">CATEGORIES <button onClick={()=>{setCategory('');setSubcategory('')}}>CLEAR</button></div>{categories.map(c=><button key={c} className={`filter-option ${category===c?'selected':''}`} onClick={()=>chooseCategory(category===c?'':c)}>{c}<span>{category===c?'−':'+'}</span></button>)}<div className="filter-title price-title">PRICE RANGE</div><input type="range" min="100" max="100000" step="100" value={maxPrice} onChange={e=>setMaxPrice(Number(e.target.value))}/><small>Up to ₹{maxPrice.toLocaleString('en-IN')}</small></aside>}
      <section className="shop-results">{loading?<LoadingState/>:error?<LoadingState error={error}/>:filtered.length?<div className="product-grid">{filtered.map(p=><ProductCard key={p.id} product={p}/>)}</div>:<div className="state-panel">No pieces found. Try another search or category.</div>}</section></div></main>;
}

function ProductDetails() {
  const { id } = useParams(); const [product,setProduct]=useState(null); const [loading,setLoading]=useState(true); const [qty,setQty]=useState(1); const [selectedImage,setSelectedImage]=useState(0); const [size,setSize]=useState(''); const [similar,setSimilar]=useState([]); const {addToCart,toggleWishlist,wishlist}=useStore(); const navigate=useNavigate();
  useEffect(()=>{let active=true;getProductById(id).then(current=>{if(active){setProduct(current);setSize(current.sizes?.[0]||'');getProducts(100).then(items=>{if(!active)return;const related=items.filter(item=>String(item.id)!==String(id)&&item.category===current.category);setSimilar(related.length?related.slice(0,4):items.filter(item=>String(item.id)!==String(id)).slice(0,4))}).catch(()=>setSimilar([]))}}).catch(()=>{if(active)setProduct(null)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[id]);
  if(loading)return <LoadingState/>; if(!product)return <LoadingState error="This product could not be found."/>;
  const images=product.images?.length?product.images:[product.thumbnail]; const buyNow=()=>{addToCart({...product, selectedSize:size},qty);navigate('/checkout')};
  return <main className="page-shell"><div className="breadcrumb"><Link to="/">Home</Link><ChevronRight size={13}/><Link to="/shop">Collections</Link><ChevronRight size={13}/>{product.title}</div><div className="detail-layout"><div className="detail-gallery"><div className="detail-thumbs">{images.slice(0,5).map((img,i)=><button className={selectedImage===i?'active':''} key={img} onClick={()=>setSelectedImage(i)}><img src={img} alt="Product view" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = getFallbackImage(); }}/></button>)}</div><div className="detail-main-image"><img src={images[selectedImage]} alt={product.title} onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = getFallbackImage(); }}/></div></div><div className="detail-copy"><span className="eyebrow">{product.brand || 'SLICKO SELECT'} · {product.category}</span><h1>{product.title}</h1><div className="detail-rating">★ {product.rating} <span>· {product.stock} pieces available</span></div><div className="detail-price">₹{Math.round(product.price).toLocaleString('en-IN')} <del>₹{Math.round(product.price*1.2).toLocaleString('en-IN')}</del><span>Inclusive of all taxes</span></div><p className="detail-description">{product.description}</p><div className="detail-rule"/>{product.sizes?.length>0&&<><div className="option-label">SELECT SIZE <span>SIZE GUIDE ↗</span></div><div className="size-options">{product.sizes.map(s=><button className={size===s?'active':''} key={s} onClick={()=>setSize(s)}>{s}</button>)}</div></>}<div className="option-label">QUANTITY</div><div className="quantity-control"><button onClick={()=>setQty(Math.max(1,qty-1))}><Minus size={14}/></button><b>{qty}</b><button onClick={()=>setQty(qty+1)}><Plus size={14}/></button></div><div className="detail-actions"><button className="btn btn-primary" onClick={()=>addToCart({...product,selectedSize:size},qty)}>ADD TO BAG <ShoppingBagIcon/></button><button className="btn btn-outline" onClick={buyNow}>BUY NOW <ArrowUpRight size={16}/></button></div><button className="detail-wishlist" onClick={()=>toggleWishlist(product)}>{wishlist.some(p=>p.id===product.id)?'♥ SAVED TO WISHLIST':'♡ ADD TO WISHLIST'}</button><div className="detail-perks"><div><Truck/> Complimentary delivery on eligible orders</div><div><RotateCcw/> Easy returns on eligible items</div><div><ShieldCheck/> Secure checkout experience</div></div></div></div><section className="section similar-section"><div className="section-heading"><div><span className="eyebrow">YOU MAY ALSO LOVE</span><h2>Complete the <em>look.</em></h2><p>More pieces selected from the SLICKO collection.</p></div></div><div className="product-grid">{similar.map(item=><ProductCard key={item.id} product={item}/>)}</div></section></main>;
}
function ShoppingBagIcon(){return <span aria-hidden="true">↗</span>}

function OrderSuccess(){const {orderId}=useParams();const {orders}=useStore();const order=orders.find(o=>o.id===orderId);return <main className="success-page"><div className="success-mark"><Check size={36}/></div><span className="eyebrow">THANK YOU FOR CHOOSING SLICKO</span><h1>Order <em>confirmed.</em></h1><p>Your order has been placed successfully. We're getting your pieces ready.</p><div className="success-order"><span>ORDER REFERENCE</span><b>{orderId}</b><span>ORDER TOTAL</span><b>₹{(order?.total||0).toLocaleString('en-IN')}</b></div><div className="success-actions"><Link className="btn btn-primary" to={`/track/${orderId}`}>TRACK YOUR ORDER <ArrowRight size={15}/></Link><Link className="btn btn-outline" to="/shop">CONTINUE SHOPPING</Link></div></main>}

function Wishlist(){const {wishlist,toggleWishlist,addToCart}=useStore();return <main className="page-shell"><div className="page-title-row"><div><span className="eyebrow">YOUR SAVED EDIT</span><h1>Wish <em>list.</em></h1></div><span>{wishlist.length} SAVED</span></div>{wishlist.length?<div className="product-grid">{wishlist.map(p=><div key={p.id}><ProductCard product={p}/><button className="remove-wish" onClick={()=>toggleWishlist(p)}>REMOVE FROM WISHLIST</button></div>)}</div>:<div className="empty-state"><h2>A little something to dream about.</h2><p>Save the pieces you love and find them here.</p><Link className="btn btn-primary" to="/shop">EXPLORE COLLECTIONS</Link></div>}</main>}

function RequireAuth({children}){const {user}=useStore();return user?children:<Navigate to="/login" replace/>}
export default function App(){return <><Header/><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/categories" element={<CategoriesPage/>}/><Route path="/sellers" element={<SellersPage/>}/><Route path="/product/:id" element={<ProductDetails/>}/><Route path="/cart" element={<Cart/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/order-success/:orderId" element={<OrderSuccess/>}/><Route path="/track/:orderId" element={<RequireAuth><TrackOrder/></RequireAuth>}/><Route path="/wishlist" element={<Wishlist/>}/><Route path="/login" element={<Login/>}/><Route path="/faq" element={<FAQ/>}/><Route path="/help" element={<Help/>}/><Route path="/account" element={<RequireAuth><AccountLayout/></RequireAuth>}><Route index element={<ProfilePage/>}/><Route path="profile" element={<Navigate to="/account" replace/>}/><Route path="orders" element={<OrdersPage/>}/><Route path="returns" element={<ReturnsPage/>}/><Route path="coupons" element={<CouponsPage/>}/><Route path="payment-history" element={<PaymentHistoryPage/>}/><Route path="payments" element={<PaymentsPage/>}/><Route path="addresses" element={<AddressesPage/>}/><Route path="following" element={<FollowingPage/>}/><Route path="notifications" element={<NotificationsPage/>}/><Route path="settings" element={<SettingsPage/>}/><Route path="history" element={<Navigate to="/account" replace/>}/><Route path="password" element={<Navigate to="/account" replace/>}/></Route><Route path="*" element={<main className="page-shell state-panel">Page not found. <Link to="/">Return home</Link></main>}/></Routes><Footer/><BottomNav/></>}
