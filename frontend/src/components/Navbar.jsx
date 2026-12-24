import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, X, User } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';

const cat = c => `/new-arrivals?category=${encodeURIComponent(c)}`;
const LINKS = [['/', 'Home'], [cat('Men'), 'Men'], [cat('Women'), 'Women'], [cat('Kids'), 'Kids'], [cat('Footwear'), 'Footwear'], [cat('Accessories'), 'Accessories'], [cat('Beauty'), 'Beauty'], ['/#brands', 'Brands']];

function Count({ n, label }) {
  // key change re-mounts the badge so the bump animation replays on every change.
  return n > 0 ? <b key={n} className="badge bump" aria-hidden="true">{n}</b> : null;
}

export default function Navbar() {
  const { isAuthed, user, logout } = useAuth();
  const { cartCount, wishCount } = useShop();
  const [open, setOpen] = useState(false);
  const [sOpen, setSOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const loc = useLocation();
  const inp = useRef(null);
  const go = () => setOpen(false);

  useEffect(() => {
    let t = false;
    const f = () => { const s = window.scrollY > 24; if (s !== t) { t = s; setScrolled(s); } };
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  useEffect(() => { setOpen(false); setSOpen(false); }, [loc.pathname, loc.search]);
  useEffect(() => { if (sOpen) inp.current?.focus(); }, [sOpen]);
  useEffect(() => { document.body.classList.toggle('menu-open', open); return () => document.body.classList.remove('menu-open'); }, [open]);

  const submit = e => { e.preventDefault(); if (q.trim()) { nav(`/new-arrivals?search=${encodeURIComponent(q.trim())}`); setQ(''); setSOpen(false); go(); } };
  const isActive = to => {
    if (to === '/') return loc.pathname === '/' && !loc.hash;
    if (to === '/#brands') return loc.pathname === '/' && loc.hash === '#brands';
    const [p, s] = to.split('?'); return loc.pathname === p && loc.search === `?${s}`;
  };

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-in">
        <Logo />
        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
          {LINKS.map(([to, label]) => <Link key={label} to={to} onClick={go} className={isActive(to) ? 'active' : ''}>{label}</Link>)}
          <div className="nav-mobile-auth">
            {isAuthed ? <button className="btn btn-ghost" onClick={() => { logout(); go(); }}>Sign Out</button> : <Link className="btn btn-primary" to="/login" onClick={go}>Sign In</Link>}
          </div>
        </nav>
        <div className="nav-tools">
          <form className={`nav-search ${sOpen ? 'open' : ''}`} onSubmit={submit} role="search">
            <input ref={inp} value={q} onChange={e => setQ(e.target.value)} placeholder="Search fashion, brands…" aria-label="Search products" tabIndex={sOpen ? 0 : -1} onKeyDown={e => e.key === 'Escape' && setSOpen(false)} />
            <button type={sOpen && q.trim() ? 'submit' : 'button'} className="icon-btn" aria-label={sOpen ? 'Search' : 'Open search'} onClick={() => { if (!sOpen) setSOpen(true); else if (!q.trim()) setSOpen(false); }}>{sOpen && !q.trim() ? <X size={19} /> : <Search size={19} />}</button>
          </form>
          <Link className="icon-btn" to="/wishlist" aria-label={`Wishlist, ${wishCount} items`}><Heart size={20} /><Count n={wishCount} /></Link>
          <Link className="icon-btn" to="/cart" aria-label={`Cart, ${cartCount} items`}><ShoppingBag size={20} /><Count n={cartCount} /></Link>
          <Link className="icon-btn" to={isAuthed ? '/orders' : '/login'} aria-label={isAuthed ? `Account, ${(user?.name || '').split(' ')[0]}` : 'Sign in'}><User size={20} /></Link>
          {isAuthed && <button className="btn btn-ghost sm hide-m" onClick={logout}>Sign Out</button>}
          <button className="icon-btn menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
    </header>
  );
}
