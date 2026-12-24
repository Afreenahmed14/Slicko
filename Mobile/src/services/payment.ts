import { ENDPOINTS } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { PaymentMethod, PaymentMethodId, PaymentSession, PaymentVerification } from '../types/checkout';
import { ApiError } from './apiClient';
import { commerceRequest, isDevMock } from './commerce/http';

/** GET /payments/methods?addressId → PaymentMethod[] (COD eligibility is decided by the backend). */
export const getPaymentMethods = async (addressId: string, codEligible?: boolean): Promise<PaymentMethod[]> =>
  isDevMock() ? dev.devPaymentMethods(codEligible ?? false) : commerceRequest<PaymentMethod[]>(ENDPOINTS.payment.methods, { params: { addressId } });

/**
 * POST /payments/initiate { orderId, method } → PaymentSession.
 * Dev mock: always rejects — there is no gateway and we never fabricate a payment session.
 */
export const initiatePayment = (orderId: string, method: PaymentMethodId): Promise<PaymentSession> => {
  if (isDevMock()) return Promise.reject(new ApiError('NOT_CONFIGURED', 'Payment gateway is not connected yet (development build, no backend).'));
  return commerceRequest<PaymentSession>(ENDPOINTS.payment.initiate, { method: 'POST', body: { orderId, method } });
};

/**
 * POST /payments/verify { orderId, gatewayResponse } → PaymentVerification.
 * The backend verifies the gateway signature; its answer is the only source of "paid".
 */
export const verifyPayment = (orderId: string, gatewayResponse: Record<string, unknown>): Promise<PaymentVerification> => {
  if (isDevMock()) return Promise.reject(new ApiError('NOT_CONFIGURED', 'Payment gateway is not connected yet (development build, no backend).'));
  return commerceRequest<PaymentVerification>(ENDPOINTS.payment.verify, { method: 'POST', body: { orderId, gatewayResponse } });
};
