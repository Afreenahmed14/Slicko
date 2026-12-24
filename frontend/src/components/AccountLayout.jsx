import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  UserRound,
  Package,
  Heart,
  Bell,
  Settings,
  HelpCircle,
  MapPin,
  LogOut,
  Undo2,
  Ticket,
  Receipt,
  CreditCard,
  Store,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ConfirmModal from './ConfirmModal';
import { gsap, initInnerPageMotion } from '../utils/gsapAnimations';

export const Avatar = ({ user, size = 48 }) =>
  user?.avatar ? (
    <img className="avatar avatar-img" style={{ width: size, height: size }} src={user.avatar} alt="Profile" />
  ) : (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {(user?.name || 'S').slice(0, 1).toUpperCase()}
    </div>
  );

const links = [
  ['/account', 'My profile', UserRound, true],
  ['/account/orders', 'My orders', Package],
  ['/account/returns', 'My returns', Undo2],
  ['/wishlist', 'Wishlist', Heart],
  ['/account/coupons', 'My coupons', Ticket],
  ['/account/payments', 'Payment methods', CreditCard],
  ['/account/payment-history', 'Payment history', Receipt],
  ['/account/addresses', 'Saved addresses', MapPin],
  ['/account/notifications', 'Notifications', Bell],
  ['/account/following', 'Following sellers', Store],
  ['/account/settings', 'Settings', Settings],
  ['/help', 'Help & contact', HelpCircle],
];

export default function AccountLayout() {
  const { user, logout } = useStore();
  const [confirm, setConfirm] = useState(false);
  const rootRef = useRef(null);
  const location = useLocation();

  const isStandaloneRefPage =
    location.pathname.startsWith('/account/orders') ||
    location.pathname.startsWith('/account/notifications') ||
    location.pathname.startsWith('/account/settings');

  useEffect(() => {
    if (!rootRef.current || isStandaloneRefPage) return undefined;
    const ctx = gsap.context(() => {
      initInnerPageMotion(rootRef.current);
    }, rootRef);
    return () => ctx.revert();
  }, [isStandaloneRefPage]);

  if (isStandaloneRefPage) {
    return <Outlet />;
  }

  return (
    <main className="page-shell slk-page account-layout" ref={rootRef}>
      <aside className="account-sidebar slk-card" data-slk-hero>
        <div className="account-user">
          <Avatar user={user} />
          <div>
            <b>{user?.name || 'Welcome to SLICKO'}</b>
            <small>{user?.email}</small>
          </div>
        </div>
        <nav className="account-nav" aria-label="Account sections">
          {links.map(([to, label, Icon, end]) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="sidebar-logout" onClick={() => setConfirm(true)}>
          <LogOut size={16} />
          <span>Log out</span>
        </button>
      </aside>

      <section className="account-content" data-slk-hero>
        <Outlet />
      </section>

      {confirm && (
        <ConfirmModal
          title="You are going to log out"
          text="Are you sure you want to log out of your SLICKO account?"
          confirmLabel="Logout"
          onCancel={() => setConfirm(false)}
          onConfirm={logout}
        />
      )}
    </main>
  );
}
