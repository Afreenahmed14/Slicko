import React from 'react';
import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { useLayoutEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import BottomNav from './components/BottomNav';
import AccountLayout from './pages/account/AccountLayout';
import Home from './pages/home/Home';
import Shop from './pages/shop/Shop';
import ProductDetails from './pages/product/Product';
import Cart from './pages/cart/CartPage';
import Wishlist from './pages/wishlist/Wishlist';
import OrderSuccess from './pages/order-success/OrderSuccess';
import Login from './pages/login/Login';
import CategoriesPage from './pages/categories/Categories';
import SellersPage from './pages/sellers/Sellers';
import Checkout from './pages/checkout/Checkout';
import FAQ from './pages/faq/FAQ';
import Help from './pages/help/Help';
import Deals from './pages/deals/Deals';
import Brands from './pages/brands/Brands';
import Reels from './pages/reels/Reels';
import ProfilePage from './pages/account/profile/Profile';
import AddressesPage from './pages/account/addresses/Addresses';
import OrdersPage from './pages/account/orders/Orders';
import ReturnsPage from './pages/account/returns/Returns';
import CouponsPage from './pages/account/coupons/Coupons';
import PaymentsPage from './pages/account/payments/Payments';
import PaymentHistoryPage from './pages/account/payment-history/PaymentHistory';
import FollowingPage from './pages/account/following/Following';
import NotificationsPage from './pages/account/notifications/Notifications';
import SettingsPage from './pages/account/settings/Settings';
import TrackOrder from './pages/account/tracking/TrackOrder';
import RequireAuth from './pages/auth/RequireAuth';
import Toast from './components/Toast';

// Keep every newly opened route at the top instead of preserving the previous page's scroll.
function ScrollToTop() {
  const location = useLocation();
  // Every page opens at the top. The jump is instant (the site's smooth scrolling would
  // animate it) and repeated briefly, because animated sections change the page height as they load.
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    if (location.hash) return undefined;
    const jump = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    jump();
    const frame = requestAnimationFrame(jump);
    const timers = [120, 400].map(ms => setTimeout(jump, ms));
    return () => { cancelAnimationFrame(frame); timers.forEach(clearTimeout); };
  }, [location.pathname, location.search, location.hash]);
  return null;
}

// Main route map: each screen is maintained in its own pages folder.
export default function App(){
  const location = useLocation();
  return <><ScrollToTop/><Header/><div className="sx-route-stage" key={location.pathname + location.search}><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/shop" element={<Shop/>}/>
    <Route path="/categories" element={<CategoriesPage/>}/>
    <Route path="/sellers" element={<SellersPage/>}/>
    <Route path="/deals" element={<Deals/>}/>
    <Route path="/brands" element={<Brands/>}/>
    <Route path="/reels" element={<Reels/>}/>
    <Route path="/product/:id" element={<ProductDetails/>}/>
    <Route path="/cart" element={<Cart/>}/>
    <Route path="/checkout" element={<Checkout/>}/>
    <Route path="/order-success/:orderId" element={<OrderSuccess/>}/>
    <Route path="/track/:orderId" element={<RequireAuth><TrackOrder/></RequireAuth>}/>
    <Route path="/wishlist" element={<Wishlist/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/faq" element={<FAQ/>}/>
    <Route path="/help" element={<Help/>}/>
    <Route path="/account" element={<RequireAuth><AccountLayout/></RequireAuth>}>
      <Route index element={<ProfilePage/>}/>
      <Route path="profile" element={<Navigate to="/account" replace/>}/>
      <Route path="orders" element={<OrdersPage/>}/><Route path="returns" element={<ReturnsPage/>}/>
      <Route path="coupons" element={<CouponsPage/>}/><Route path="payment-history" element={<PaymentHistoryPage/>}/>
      <Route path="payments" element={<PaymentsPage/>}/><Route path="addresses" element={<AddressesPage/>}/>
      <Route path="following" element={<FollowingPage/>}/><Route path="notifications" element={<NotificationsPage/>}/>
      <Route path="settings" element={<SettingsPage/>}/><Route path="history" element={<Navigate to="/account" replace/>}/>
      <Route path="password" element={<Navigate to="/account" replace/>}/>
    </Route>
    <Route path="*" element={<main className="page-shell state-panel">Page not found. <Link to="/">Return home</Link></main>}/>
  </Routes></div><Footer/><BottomNav/><Toast/></>;
}
