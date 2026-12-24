// Central configuration. Change the base URL in .env (VITE_API_BASE_URL).
const configuredApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
// Local Vite projects normally run the API over HTTP. Browsers reject HTTPS when
// the local backend only serves HTTP, so normalize localhost URLs automatically.
const localApiBase = configuredApiBase.replace(/^https:\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/i, 'http://$1');
export const API_BASE = localApiBase.replace(/\/$/, '');

/**
 * ENDPOINT MAP — the ONLY place route names live.
 * These paths are mapped to the SLICKO backend route files shipped with this update.
 * Functions take path params. Query/body shapes are normalised in api/services.js.
 */
export const ENDPOINTS = {
  // ---- Auth (POST) ----
  register: '/auth/register',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  logoutAll: '/auth/logout-all',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  // ---- Profile / addresses ----
  me: '/users/me',
  addresses: '/users/me/addresses',
  address: id => `/users/me/addresses/${id}`,
  changePassword: '/users/me/password',
  // ---- Catalogue ----
  products: '/products',
  product: id => `/products/${id}`,
  productImages: id => `/products/${id}/images`, // seller/admin, multipart
  recommendations: '/products/recommended',
  // ---- Cart / wishlist ----
  cart: '/cart',
  cartAdd: '/cart/items',
  cartItem: productId => `/cart/items/${productId}`,
  wishlist: '/wishlist',
  wishlistAdd: '/wishlist/items',
  wishlistItem: productId => `/wishlist/items/${productId}`,
  // ---- Orders / payments / tracking / returns ----
  checkoutSummary: '/orders/checkout/summary',
  orders: '/orders',
  order: id => `/orders/${id}`,
  orderCancel: id => `/orders/${id}/cancel`,
  razorpayOrder: orderId => `/payments/orders/${orderId}/razorpay`,
  razorpayVerify: orderId => `/payments/orders/${orderId}/verify`,
  trackOrder: id => `/tracking/orders/${id}`,
  returnCreate: orderId => `/returns/orders/${orderId}`,
  returnEligibility: orderId => `/returns/orders/${orderId}/eligibility`,
  myReturns: '/returns/my',
  // ---- Homepage content (not part of the catalog PDF; unchanged) ----
  collections: '/homepage/collections',
  campaigns: '/homepage/campaigns',
  offers: '/homepage/offers',
  brands: '/homepage/brands',
  bestSellers: '/homepage/best-sellers',
  newsletter: '/newsletter/subscribe',
};

// Checkout value sent as `paymentMethod` in POST /orders. Confirm against the backend placeOrder schema.
export const PAYMENT_METHOD = { cod: 'cod', online: 'online' };

// Homepage refresh strategy: refetch on mount, on tab focus, and every POLL_MS.
export const POLL_MS = 60_000;

export const DELIVERY_FEE = { threshold: 999, fee: 49 }; // display estimate only; backend total is authoritative
