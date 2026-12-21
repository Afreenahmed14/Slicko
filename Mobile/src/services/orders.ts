import { ENDPOINTS, buildPath } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { CreateOrderInput, Order, OrderStatusInfo } from '../types/checkout';
import { ApiError } from './apiClient';
import { commerceRequest, isDevMock } from './commerce/http';

/**
 * POST /orders → Order. Sends `Idempotency-Key` so a retried request can never create two orders.
 * Dev mock: rejects — we never fabricate a placed order.
 */
export const createOrder = (input: CreateOrderInput): Promise<Order> => {
  if (isDevMock()) return Promise.reject(new ApiError('NOT_CONFIGURED', 'No backend is connected, so an order can’t be placed in this development build.'));
  const { idempotencyKey, ...body } = input;
  return commerceRequest<Order>(ENDPOINTS.orders.create, { method: 'POST', body, headers: { 'Idempotency-Key': idempotencyKey } });
};

/** GET /orders/:orderId → Order */
export const getOrderDetails = (orderId: string): Promise<Order> => {
  if (isDevMock()) return Promise.reject(new ApiError('NOT_CONFIGURED', 'No backend is connected.'));
  return commerceRequest<Order>(buildPath(ENDPOINTS.orders.details, { orderId }));
};

/** GET /orders/:orderId/status → OrderStatusInfo (lightweight polling). */
export const getOrderStatus = (orderId: string): Promise<OrderStatusInfo> => {
  if (isDevMock()) return Promise.reject(new ApiError('NOT_CONFIGURED', 'No backend is connected.'));
  return commerceRequest<OrderStatusInfo>(buildPath(ENDPOINTS.orders.status, { orderId }));
};

/** DEV ONLY: clearly-labelled preview of the confirmation screen (`isDevPreview: true`, status "preview"). */
export const getDevPreviewOrder = (addressId: string): Promise<Order> =>
  isDevMock() ? dev.devPreviewOrder(addressId) : Promise.reject(new ApiError('NOT_CONFIGURED', 'Dev preview is only available in development builds without a backend.'));
