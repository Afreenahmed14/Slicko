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
    updateItem: e('CART_UPDATE', '/cart/items/:itemId'),
    removeItem: e('CART_REMOVE', '/cart/items/:itemId'),
    clear: e('CART_CLEAR', '/cart'),
    saveForLater: e('CART_SAVE_LATER', '/cart/items/:itemId/save-for-later'),
    moveToCart: e('CART_MOVE_TO_CART', '/cart/saved/:itemId/move-to-cart'),
  },
  address: {
    list: e('ADDRESS_LIST', '/addresses'),
    create: e('ADDRESS_CREATE', '/addresses'),
    update: e('ADDRESS_UPDATE', '/addresses/:addressId'),
    remove: e('ADDRESS_REMOVE', '/addresses/:addressId'),
    setDefault: e('ADDRESS_DEFAULT', '/addresses/:addressId/default'),
  },
  coupon: {
    available: e('COUPON_AVAILABLE', '/coupons/available'),
    apply: e('COUPON_APPLY', '/cart/coupon'),
    remove: e('COUPON_REMOVE', '/cart/coupon'),
  },
  checkout: {
    summary: e('CHECKOUT_SUMMARY', '/checkout/summary'),
    validate: e('CHECKOUT_VALIDATE', '/checkout/validate'),
  },
  payment: {
    methods: e('PAYMENT_METHODS', '/payments/methods'),
    initiate: e('PAYMENT_INITIATE', '/payments/initiate'),
    verify: e('PAYMENT_VERIFY', '/payments/verify'),
  },
  orders: {
    create: e('ORDER_CREATE', '/orders'),
    details: e('ORDER_DETAILS', '/orders/:orderId'),
    status: e('ORDER_STATUS', '/orders/:orderId/status'),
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
  notifications: {
    unreadCount: e('NOTIFICATIONS_UNREAD', '/notifications/unread-count'),
  },
} as const;

export const buildPath = (template: string, params: Record<string, string>) =>
  template.replace(/:([A-Za-z]+)/g, (_, k: string) => encodeURIComponent(params[k] ?? ''));
