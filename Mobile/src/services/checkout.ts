import { ENDPOINTS } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { DeliveryInstructions } from '../types/address';
import type { CheckoutSummary, CheckoutValidation } from '../types/checkout';
import { commerceRequest, isDevMock } from './commerce/http';

export type CheckoutRequest = { addressId: string; deliveryInstructions?: DeliveryInstructions };

/** POST /checkout/summary → CheckoutSummary (authoritative totals, COD eligibility, delivery ETAs). */
export const getCheckoutSummary = (req: CheckoutRequest): Promise<CheckoutSummary> =>
  isDevMock() ? dev.devCheckoutSummary(req.addressId) : commerceRequest<CheckoutSummary>(ENDPOINTS.checkout.summary, { method: 'POST', body: req });

/** POST /checkout/validate → CheckoutValidation (stock, price changes, serviceability). */
export const validateCheckout = (req: CheckoutRequest): Promise<CheckoutValidation> =>
  isDevMock() ? dev.devValidateCheckout() : commerceRequest<CheckoutValidation>(ENDPOINTS.checkout.validate, { method: 'POST', body: req });
