/**
 * Single place for every commerce endpoint path. Paths are RELATIVE to
 * EXPO_PUBLIC_API_BASE_URL and are PLACEHOLDERS for the backend team — change them
 * here (or override per-path via EXPO_PUBLIC_ENDPOINT_<KEY>) without touching any UI.
 * `:id` style segments are filled by `buildPath`.
 */
const e = (key: string, fallback: string) => process.env[`EXPO_PUBLIC_ENDPOINT_${key}`] ?? fallback;

export const ENDPOINTS = {
  profile: {
    orders: e('MY_ORDERS', '/orders'),
    balance: e('BALANCE', '/wallet/balance'),
    payLater: e('PAYLATER', '/paylater'),
    payLaterActivate: e('PAYLATER_ACTIVATE', '/paylater/activate'),
  },
  cart: {
    get: e('CART_GET', '/cart'),
    addItem: e('CART_ADD', '/cart/items'),
    updateItem: e('CART_UPDATE', '/cart/items/:productId'),
    removeItem: e('CART_REMOVE', '/cart/items/:productId'),
    clear: e('CART_CLEAR', '/cart'),
    saveForLater: e('CART_SAVE_LATER', '/cart/items/:productId/save-for-later'),
    moveToCart: e('CART_MOVE_TO_CART', '/cart/saved/:productId/move-to-cart'),
  },
  address: {
    list: e('ADDRESS_LIST', '/users/me/addresses'),
    create: e('ADDRESS_CREATE', '/users/me/addresses'),
    update: e('ADDRESS_UPDATE', '/users/me/addresses/:addressId'),
    remove: e('ADDRESS_REMOVE', '/users/me/addresses/:addressId'),
    setDefault: e('ADDRESS_DEFAULT', '/users/me/addresses/:addressId'),
  },
  coupon: {
    available: e('COUPON_AVAILABLE', '/coupons/available'),
    apply: e('COUPON_APPLY', '/cart/coupon'),
    remove: e('COUPON_REMOVE', '/cart/coupon'),
  },
  checkout: {
    summary: e('CHECKOUT_SUMMARY', '/orders/checkout/summary'),
    validate: e('CHECKOUT_VALIDATE', '/orders/checkout/validate'),
  },
  payment: {
    methods: e('PAYMENT_METHODS', '/payments/methods'),
    initiate: e('PAYMENT_INITIATE', '/payments/initiate'),
    verify: e('PAYMENT_VERIFY', '/payments/verify'),
  },
  orders: {
    create: e('ORDER_CREATE', '/orders'),
    list: e('MY_ORDERS', '/orders'),
    details: e('ORDER_DETAILS', '/orders/:orderId'),
    cancel: e('ORDER_CANCEL', '/orders/:orderId/cancel'),
    tracking: e('ORDER_TRACKING', '/tracking/orders/:orderId'),
  },
  products: {
    details: e('PRODUCT_DETAILS', '/products/:productId'),
    delivery: e('PRODUCT_DELIVERY', '/products/:productId/delivery'),
    reviews: e('PRODUCT_REVIEWS', '/products/:productId/reviews'),
    reviewHelpful: e('REVIEW_HELPFUL', '/reviews/:reviewId/helpful'),
    completeTheLook: e('PRODUCT_COMPLETE_LOOK', '/products/:productId/complete-the-look'),
    similar: e('PRODUCT_SIMILAR', '/products/:productId/similar'),
  },
  tryOn: {
    /** Optional. Virtual Try-On is only offered as a working feature when this is configured. */
    create: process.env.EXPO_PUBLIC_ENDPOINT_TRYON_CREATE ?? null,
    /** Optional. Multi-product outfit try-on (Vibes). POST multipart → job. Enabled only when set. */
    outfit: process.env.EXPO_PUBLIC_ENDPOINT_TRYON_OUTFIT ?? null,
    outfitStatus: e('TRYON_OUTFIT_STATUS', '/tryon/outfits/:jobId'),
    outfitDeletePhoto: e('TRYON_OUTFIT_DELETE_PHOTO', '/tryon/outfits/:jobId/photo'),
  },
  explore: {
    /** Backend endpoint that returns real Vibes reels and their catalogue product combos. */
    reels: e('EXPLORE_REELS', '/explore/reels'),
  },
  vibes: {
    recommendedReels: e('VIBES_RECOMMENDED', '/explore/reels/:reelId/recommended'),
    like: e('VIBES_LIKE', '/explore/reels/:reelId/like'),
    follow: e('VIBES_FOLLOW', '/creators/:creatorId/follow'),
  },
  seller: {
    me: e('SELLER_ME', '/seller/auth/me'),
    dashboard: e('SELLER_DASHBOARD', '/seller/dashboard'),
    store: e('SELLER_STORE', '/seller/auth/store'),
    products: e('SELLER_PRODUCTS', '/seller/products'),
    product: e('SELLER_PRODUCT', '/seller/products/:productId'),
    productImages: e('SELLER_PRODUCT_IMAGES', '/seller/products/:productId/images'),
    orders: e('SELLER_ORDERS', '/seller/orders'),
    order: e('SELLER_ORDER', '/seller/orders/:orderId'),
    returns: e('SELLER_RETURNS', '/seller/orders/returns'),
    scanShipment: e('SELLER_SCAN_SHIPMENT', '/seller/orders/scan'),
  },
  admin: {
    dashboard: e('ADMIN_DASHBOARD', '/admin/dashboard'),
    sellers: e('ADMIN_SELLERS', '/admin/sellers'),
    approveSeller: e('ADMIN_APPROVE_SELLER', '/admin/sellers/:sellerId/approve'),
    rejectSeller: e('ADMIN_REJECT_SELLER', '/admin/sellers/:sellerId/reject'),
    suspendSeller: e('ADMIN_SUSPEND_SELLER', '/admin/sellers/:sellerId/suspend'),
    reinstateSeller: e('ADMIN_REINSTATE_SELLER', '/admin/sellers/:sellerId/reinstate'),
    products: e('ADMIN_PRODUCTS', '/admin/products'),
    product: e('ADMIN_PRODUCT', '/admin/products/:productId'),
    blockProduct: e('ADMIN_BLOCK_PRODUCT', '/admin/products/:productId/block'),
    unblockProduct: e('ADMIN_UNBLOCK_PRODUCT', '/admin/products/:productId/unblock'),
  },
  notifications: {
    unreadCount: e('NOTIFICATIONS_UNREAD', '/notifications/unread-count'),
  },
} as const;

export const buildPath = (template: string, params: Record<string, string>) =>
  template.replace(/:([A-Za-z]+)/g, (_, k: string) => encodeURIComponent(params[k] ?? ''));
