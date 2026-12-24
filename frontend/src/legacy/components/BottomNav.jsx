import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, LayoutGrid, Store, ShoppingBag, UserRound } from 'lucide-react';
import { useStore } from '../context/StoreContext';
// Mobile tab bar: Home, Categories, Sellers, Cart, Account.
export default function BottomNav() {
  const { cart } = useStore();
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  const tabs = [['/', 'Home', Home], ['/categories', 'Categories', LayoutGrid], ['/sellers', 'Sellers', Store], ['/cart', 'Cart', ShoppingBag], ['/account', 'Account', UserRound]];
  return <nav className="bottom-nav" aria-label="Main">{tabs.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'active' : ''}><span className="bn-icon"><Icon size={20}/>{label === 'Cart' && count > 0 && <i>{count}</i>}</span>{label}</NavLink>)}</nav>;
}
