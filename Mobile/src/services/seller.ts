import { ENDPOINTS, buildPath } from '../config/endpoints';
import { commerceRequest } from './commerce/http';

export type PageParams = { page?: number; limit?: number; search?: string; status?: string; sort?: string; category?: string };
export type SellerProductInput = {
  name: string; category: string; price: number; stock: number;
  description?: string; brand?: string; compareAtPrice?: number | null;
  sku?: string; tags?: string[] | string; isActive?: boolean;
};
const query = (params: PageParams) =>
  Object.entries(params).filter(([,v]) => v !== undefined && v !== '').map(([k,v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&');
const withQuery = (path: string, params: PageParams) => {
  const qs = query(params); return qs ? `${path}?${qs}` : path;
};
export const getSellerProfile = () => commerceRequest<any>(ENDPOINTS.seller.me);
export const getSellerDashboard = () => commerceRequest<any>(ENDPOINTS.seller.dashboard);
export const getSellerStore = () => commerceRequest<any>(ENDPOINTS.seller.store);
export const updateSellerStore = (body: Record<string, unknown>) =>
  commerceRequest<any>(ENDPOINTS.seller.store, { method: 'PATCH', body });
export const getSellerProducts = (params: PageParams = {}) =>
  commerceRequest<any>(withQuery(ENDPOINTS.seller.products, params));
export const getSellerProduct = (productId: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.seller.product, { productId }));
export const createSellerProduct = (body: SellerProductInput) =>
  commerceRequest<any>(ENDPOINTS.seller.products, { method: 'POST', body });
export const updateSellerProduct = (productId: string, body: Partial<SellerProductInput>) =>
  commerceRequest<any>(buildPath(ENDPOINTS.seller.product, { productId }), { method: 'PATCH', body });
export const deactivateSellerProduct = (productId: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.seller.product, { productId }), { method: 'DELETE' });
export const getSellerOrders = (params: PageParams = {}) =>
  commerceRequest<any>(withQuery(ENDPOINTS.seller.orders, params));
export const getSellerOrder = (orderId: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.seller.order, { orderId }));
export const getSellerReturns = () => commerceRequest<any>(ENDPOINTS.seller.returns);
export const recordSellerShipmentScan = (body: { qr: string; eventId: string; location?: string; note?: string }) =>
  commerceRequest<any>(ENDPOINTS.seller.scanShipment, { method: 'POST', body });
