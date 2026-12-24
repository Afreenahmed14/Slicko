import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Heart, ShoppingBag, UserRound, Menu, X, Sun, Moon } from 'lucide-react';
import Logo from './Logo';
import { useStore } from '../context/StoreContext';

export const categories = ["Men's Clothing", "Women's Clothing", 'Watches', 'Footwear & Shoes', 'Bags & Luggage', 'Beauty', 'Home And Living', 'WinterWear', 'New Arrivals', 'Luxe'];

export default function Header({ onSearch }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { cart, wishlist, settings, updateSettings } = useStore();
  const darkMode = !!settings.dark;
  const setDarkMode = fn => updateSettings({ dark: fn(darkMode) });
  const navigate = useNavigate();
  const location = useLocation();
  const submit = (e) => { e.preventDefault(); onSearch?.(query); navigate(`/shop?search=${encodeURIComponent(query)}`); setMenuOpen(false); };

  // The approved SLICKO landing-page navbar is intentionally isolated to `/`.
  // Existing navigation on all inner pages remains unchanged.
  if (location.pathname === '/') return <header className="slicko-site-header">
    <Logo />
    <nav className="slicko-main-nav" aria-label="Main navigation">
      <Link className="active" to="/">Home</Link>
      <Link to="/shop?sort=deals">Deals</Link>
      <Link to="/shop?collection=new-arrivals">New Arrivals</Link>
      <Link to="/faq">About</Link>
    </nav>
    <div className="slicko-header-actions">
      <form className="slicko-search" onSubmit={submit}><input aria-label="Search products" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products"/><button aria-label="Search"><Search size={21}/></button></form>
      <Link className="slicko-header-icon" to="/wishlist" aria-label="Wishlist"><Heart/><i>{wishlist.length}</i></Link>
      <Link className="slicko-header-icon" to="/cart" aria-label="Shopping cart"><ShoppingBag/><i>{cart.reduce((sum,item)=>sum+item.quantity,0)}</i></Link>
      <Link className="slicko-signin" to="/login">Sign In</Link>
    </div>
  </header>;

  return <>
    <div className="announcement">THE SLICKO EDIT · Complimentary shipping on orders over ₹2,999 <span>DISCOVER MORE ↗</span></div>
    <header className="site-header">
      <button className="icon-btn mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
      <Logo />
      <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`}>
        <Link to="/shop" onClick={() => setMenuOpen(false)}>New In</Link>
        <Link to="/shop?category=Men's%20Clothing" onClick={() => setMenuOpen(false)}>Men</Link>
        <Link to="/shop?category=Women's%20Clothing" onClick={() => setMenuOpen(false)}>Women</Link>
        <Link to="/shop?category=Luxe" onClick={() => setMenuOpen(false)}>Luxe</Link>
        <Link to="/shop?category=Home%20And%20Living" onClick={() => setMenuOpen(false)}>Home & Living</Link>
      </nav>
      <form className="header-search" onSubmit={submit}><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products, brands & more"/><button aria-label="Search">↵</button></form>
      <div className="header-actions">
        <button className="icon-btn theme-toggle" onClick={() => setDarkMode(v => !v)} aria-label="Toggle dark mode" title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}>{darkMode ? <Sun /> : <Moon />}</button>
        <Link className="icon-btn" to="/account" aria-label="Account"><UserRound /></Link>
        <Link className="icon-btn count-wrap" to="/wishlist" aria-label="Wishlist"><Heart /><i>{wishlist.length}</i></Link>
        <Link className="icon-btn count-wrap" to="/cart" aria-label="Shopping bag"><ShoppingBag /><i>{cart.reduce((sum, item) => sum + item.quantity, 0)}</i></Link>
      </div>
    </header>
    <div className="category-strip">{categories.map((name) => <Link key={name} to={`/shop?category=${encodeURIComponent(name)}`}>{name}</Link>)}</div>
  </>;
}
