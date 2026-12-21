import type { Cart, PriceBreakdown } from '../types/cart';

/**
 * Display-only ESTIMATE, used solely when the backend did not return `pricing`.
 * It is never sent anywhere and the UI labels it "Estimated". The backend value always wins.
 */
export function estimatePricing(cart: Cart): PriceBreakdown {
  const sellers = Array.isArray(cart.sellers) ? cart.sellers : [];
  const items = sellers.flatMap((s) => Array.isArray(s?.items) ? s.items : []);
  const totalMrp = items.reduce((t, i) => t + (i.mrp ?? i.price) * i.quantity, 0);
  const subtotal = items.reduce((t, i) => t + i.price * i.quantity, 0);
  const deliveryCharges = sellers.reduce((t, s) => t + (Number(s?.delivery?.charge) || 0), 0);
  const couponDiscount = cart.coupon?.discount ?? 0;
  return {
    totalMrp,
    productDiscount: Math.max(0, totalMrp - subtotal),
    couponDiscount,
    deliveryCharges,
    otherCharges: 0,
    payable: Math.max(0, subtotal - couponDiscount + deliveryCharges),
    totalSavings: Math.max(0, totalMrp - subtotal) + couponDiscount,
  };
}

export const resolvePricing = (cart: Cart): { pricing: PriceBreakdown; isEstimate: boolean } =>
  cart.pricing ? { pricing: cart.pricing, isEstimate: false } : { pricing: estimatePricing(cart), isEstimate: true };
