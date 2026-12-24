import { ENDPOINTS } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { Coupon, CouponResult } from '../types/cart';
import { commerceRequest, isDevMock } from './commerce/http';

/** GET /coupons/available → Coupon[] (each may carry an `ineligibleReason`). */
export const getAvailableCoupons = (): Promise<Coupon[]> =>
  isDevMock() ? dev.devAvailableCoupons() : commerceRequest<Coupon[]>(ENDPOINTS.coupon.available);

/** POST /cart/coupon { code } → { cart, message? }. 422 + error.code on an invalid/ineligible coupon. */
export const applyCoupon = (code: string): Promise<CouponResult> =>
  isDevMock() ? dev.devApplyCoupon(code) : commerceRequest<CouponResult>(ENDPOINTS.coupon.apply, { method: 'POST', body: { code: code.trim() } });

/** DELETE /cart/coupon → { cart } */
export const removeCoupon = (): Promise<CouponResult> =>
  isDevMock() ? dev.devRemoveCoupon() : commerceRequest<CouponResult>(ENDPOINTS.coupon.remove, { method: 'DELETE' });
