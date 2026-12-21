/**
 * Cart contracts. Every cart mutation returns the FULL, backend-calculated cart,
 * so the UI never has to trust its own arithmetic (see `pricing`).
 */
export type CartItem = {
  id: string; // cart line id (not product id)
  productId: string;
  name: string;
  brand?: string;
  imageUrl?: string | null;
  imageKey?: string;
  size?: string;
  color?: string;
  /** Selling price per unit. */
  price: number;
  /** Original MRP per unit, when the product is discounted. */
  mrp?: number;
  discountPercent?: number;
  quantity: number;
  /** Highest quantity the customer may pick (stock / per-order limit). */
  maxQuantity?: number;
  inStock?: boolean;
};

export type SellerDelivery = {
  /** Human-readable estimate supplied by the backend, e.g. "Delivery by Sat, 14 Dec". */
  estimatedDelivery?: string | null;
  charge: number;
  /** Order value at which this seller's delivery becomes free. */
  freeDeliveryThreshold?: number | null;
  /** How much more the customer must add to unlock free delivery. */
  amountToFreeDelivery?: number | null;
};

export type SellerGroup = {
  sellerId: string;
  sellerName: string;
  items: CartItem[];
  delivery: SellerDelivery;
};

/** Backend-authoritative totals. */
export type PriceBreakdown = {
  totalMrp: number;
  productDiscount: number;
  couponDiscount: number;
  deliveryCharges: number;
  otherCharges: number;
  payable: number;
  totalSavings: number;
};

export type AppliedCoupon = { code: string; description?: string; discount: number };

export type Cart = {
  id?: string;
  currency: string;
  sellers: SellerGroup[];
  savedForLater: CartItem[];
  coupon: AppliedCoupon | null;
  /** null when the backend has not calculated totals; the UI then shows a labelled estimate. */
  pricing: PriceBreakdown | null;
  itemCount: number;
};

export type AddToCartInput = {
  productId: string;
  quantity?: number;
  size?: string;
  color?: string;
  /**
   * Display snapshot. NEVER sent to the backend — used only by the dev mock engine
   * (which has no catalogue) to render a line item.
   */
  snapshot?: { name: string; price: number; currency?: string; imageUrl?: string | null; imageKey?: string };
};

export type Coupon = {
  code: string;
  title: string;
  description?: string;
  /** Present when the backend says why a coupon cannot be used right now. */
  ineligibleReason?: string | null;
  expiresAt?: string | null;
};

export type CouponResult = { cart: Cart; message?: string };
