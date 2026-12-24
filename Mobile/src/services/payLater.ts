import { ENDPOINTS } from '../config/endpoints';
import type { PayLaterAccount } from '../types/payLater';
import { ApiError } from './apiClient';
import { commerceRequest, isDevMock } from './commerce/http';

/**
 * PayLater is credit, so it needs the signed-in customer and a lending partner on the backend.
 * There is deliberately NO dev mock: without a backend each call rejects with NOT_CONFIGURED and the
 * screen says PayLater isn't available yet (same rule as the rest of the app).
 */
const notConnected = (what: string) => Promise.reject(new ApiError('NOT_CONFIGURED', `${what}: no backend is connected.`));

/** GET /paylater → PayLaterAccount */
export const getPayLater = (): Promise<PayLaterAccount> => (isDevMock() ? notConnected('PayLater') : commerceRequest<PayLaterAccount>(ENDPOINTS.profile.payLater));

/** POST /paylater/activate → PayLaterAccount (status is usually `pending` until the partner decides). */
export const activatePayLater = (): Promise<PayLaterAccount> =>
  isDevMock() ? notConnected('PayLater') : commerceRequest<PayLaterAccount>(ENDPOINTS.profile.payLaterActivate, { method: 'POST' });
