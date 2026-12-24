import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  Sun,
  Moon,
  Bell,
} from 'lucide-react';
import Logo from './Logo';
import { useStore } from '../context/StoreContext';
import { STAGES, orderStage } from '../utils';

export const categories = [
  "Men's Clothing",
  "Women's Clothing",
  "Kids' Clothing",
  'Watches',
  'Footwear & Shoes',
  'Bags & Luggage',
  'Beauty',
  'Home And Living',
  'WinterWear',
  'New Arrivals',
  'Luxe',
];



export default function Header({ onSearch }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');


  const { cart, wishlist, orders, readNotes, user, settings, updateSettings } = useStore();
  const darkMode = !!settings.dark;
  const setDarkMode = fn => updateSettings({ dark: fn(darkMode) });
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';


  // Compute unread notifications count matching NotificationsPage logic
  const unreadCount = useMemo(() => {
    const ids = ['welcome'];
    orders.forEach(o => {
      if (o.cancelled) ids.push(`${o.id}-c`);
      else {
        const s = orderStage(o);
        STAGES.slice(0, s + 1).forEach((_, i) => ids.push(`${o.id}-${i}`));
      }
    });
    return ids.filter(id => !readNotes.includes(id)).length;
  }, [orders, readNotes]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);


  const submit = e => {
    e.preventDefault();
    onSearch?.(query);
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
    setMenuOpen(false);
    setSearchOpen(false);
  };

  const navItems = isHome
    ? [
        { label: 'Home', to: '/', end: true },
        { label: 'Explore', to: '/shop', activeCheck: () => location.pathname === '/shop' && !location.search },
        { label: 'Women', to: "/shop?category=Women's%20Clothing", activeCheck: () => location.search.includes("Women's") },
        { label: 'Men', to: "/shop?category=Men's%20Clothing", activeCheck: () => location.search.includes("Men's") },
        { label: 'Deals', to: '/deals', activeCheck: () => location.pathname === '/deals' },
        { label: 'Brands', to: '/brands', activeCheck: () => location.pathname === '/brands' },
      ]
    : [
        { label: 'Explore', to: '/shop', activeCheck: () => location.pathname === '/shop' || location.pathname.startsWith('/product') },
        { label: 'Reels', to: '/reels', activeCheck: () => location.pathname === '/reels' },
        { label: 'Deals', to: '/deals', activeCheck: () => location.pathname === '/deals' },
        { label: 'Brands', to: '/brands', activeCheck: () => location.pathname === '/brands' || location.pathname === '/sellers' },
      ];

  return (
    <div className={`sx-header-shell ${isHome ? 'is-home' : 'is-inner'} ${scrolled ? 'is-scrolled' : ''}`}>
      {isHome && (
        <div className="announcement">
          <span>NEW SEASON · WINTER 2026</span>
          <span className="ann-sep" aria-hidden="true">·</span>
          <span>Complimentary express shipping on orders over ₹2,999</span>
          <Link to="/shop?category=New%20Arrivals" className="ann-cta">DISCOVER THE EDIT ↗</Link>
        </div>
      )}

      <header className="site-header">
        <div className="header-left">
          <button
            className="icon-btn mobile-menu"
            onClick={() => setMenuOpen(v => !v)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Logo light />


        </div>

        <nav className={`main-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Primary navigation">
          {navItems.map(item => {
            const customActive = item.activeCheck ? item.activeCheck() : undefined;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                onClick={() => {
                  setMenuOpen(false);
                  if (item.label === 'Explore') window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                }}
                className={({ isActive }) => {
                  const active = customActive !== undefined ? customActive : isActive;
                  return active ? 'active' : '';
                }}
              >
                {item.label}
              </NavLink>
            );
          })}
          <div className="mobile-nav-extras">
            <form className="mobile-nav-search" onSubmit={submit}>
              <Search size={15} />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search pieces, brands..."
                aria-label="Search products"
              />
            </form>
            <div className="mobile-nav-links-extra">
              <Link to="/categories" onClick={() => setMenuOpen(false)}>All Categories</Link>
              <Link to="/reels" onClick={() => setMenuOpen(false)}>Fashion Reels</Link>
              <Link to="/deals" onClick={() => setMenuOpen(false)}>Deals</Link>
              <Link to="/account/notifications" onClick={() => setMenuOpen(false)}>
                Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
              </Link>
            </div>
          </div>
        </nav>

        <div className="header-right">
          <form className={`header-search ${searchOpen ? 'is-open' : ''}`} onSubmit={submit} role="search">
            <Search size={15} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search silhouettes, labels..."
              aria-label="Search products and brands"
            />
            <button type="submit" aria-label="Submit search">↵</button>
          </form>

          <div className="header-actions">
            <button
              className="icon-btn mobile-search-btn"
              type="button"
              onClick={() => setSearchOpen(v => !v)}
              aria-label="Toggle search"
            >
              {searchOpen ? <X size={18} /> : <Search size={18} />}
            </button>
            <button
              className="icon-btn theme-toggle"
              type="button"
              onClick={() => setDarkMode(v => !v)}
              aria-label="Toggle color theme"
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link className="icon-btn count-wrap hide-xs" to="/account/notifications" aria-label="Notifications">
              <Bell size={18} />
              {unreadCount > 0 && <i>{unreadCount}</i>}
            </Link>
            <Link className="icon-btn count-wrap" to="/wishlist" aria-label={`Wishlist (${wishlist.length})`}>
              <Heart size={18} />
              {wishlist.length > 0 && <i>{wishlist.length}</i>}
            </Link>
            <Link className="icon-btn count-wrap" to="/cart" aria-label={`Shopping bag (${cartCount})`}>
              <ShoppingBag size={18} />
              <i>{cartCount}</i>
            </Link>
            <Link
              className={`icon-btn profile-btn ${user ? 'is-authed' : ''}`}
              to="/account"
              aria-label={user ? `Account (${user.name})` : 'Sign in or account'}
              title={user ? user.name : 'Sign in'}
            >
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="header-avatar" />
              ) : user?.name ? (
                <span className="header-initial">{user.name[0].toUpperCase()}</span>
              ) : (
                <UserRound size={18} />
              )}
            </Link>
          </div>
        </div>
      </header>
    </div>
  );
}
