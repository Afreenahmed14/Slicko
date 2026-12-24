import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { UserRound, Package, Heart, Bell, Settings, HelpCircle, MapPin, LogOut, Undo2, Ticket, Receipt, CreditCard, Store } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ConfirmModal from './ConfirmModal';

export const Avatar = ({ user, size = 48 }) => user?.avatar
  ? <img className="avatar avatar-img" style={{ width: size, height: size }} src={user.avatar} alt="Profile"/>
  : <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>{(user?.name || 'S').slice(0, 1).toUpperCase()}</div>;

const links = [
  ['/account', 'My profile', UserRound, true], ['/account/orders', 'My orders', Package], ['/account/returns', 'My returns', Undo2],
  ['/wishlist', 'Wishlist', Heart], ['/account/coupons', 'My coupons', Ticket],
  ['/account/payments', 'Payment methods', CreditCard], ['/account/payment-history', 'Payment history', Receipt], ['/account/addresses', 'Saved addresses', MapPin], ['/account/notifications', 'Notifications', Bell],
  ['/account/following', 'Following sellers', Store], ['/account/settings', 'Settings', Settings], ['/help', 'Help & contact', HelpCircle],
];

export default function AccountLayout() {
  const { user, logout } = useStore();
  const [confirm, setConfirm] = useState(false);
  return <main className="page-shell account-layout"><aside className="account-sidebar">
    <div className="account-user"><Avatar user={user}/><div><b>{user?.name || 'Welcome to SLICKO'}</b><small>{user?.email}</small></div></div>
    {links.map(([to, label, Icon, end]) => <NavLink key={to} to={to} end={end}><Icon/> {label}</NavLink>)}
    <button className="sidebar-logout" onClick={() => setConfirm(true)}><LogOut/> Log out</button>
  </aside><section className="account-content"><Outlet/></section>
  {confirm && <ConfirmModal title="You are going to log out" text="Are you sure you want to log out?" confirmLabel="Logout" onCancel={() => setConfirm(false)} onConfirm={logout}/>}
  </main>;
}
