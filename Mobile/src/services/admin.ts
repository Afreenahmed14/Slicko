import { ENDPOINTS, buildPath } from '../config/endpoints';
import { commerceRequest } from './commerce/http';

export type AdminListParams = { page?: number; limit?: number; status?: string };
const withQuery = (path: string, params: AdminListParams) => {
  const qs = Object.entries(params).filter(([,v]) => v !== undefined && v !== '')
    .map(([k,v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&');
  return qs ? `${path}?${qs}` : path;
};
export const getAdminDashboard = () => commerceRequest<any>(ENDPOINTS.admin.dashboard);
export const getAdminSellers = (params: AdminListParams = {}) =>
  commerceRequest<any>(withQuery(ENDPOINTS.admin.sellers, params));
export const approveSeller = (sellerId: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.admin.approveSeller, { sellerId }), { method: 'PATCH' });
export const rejectSeller = (sellerId: string, reason: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.admin.rejectSeller, { sellerId }), { method: 'PATCH', body: { reason } });
export const suspendSeller = (sellerId: string, reason: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.admin.suspendSeller, { sellerId }), { method: 'PATCH', body: { reason } });
export const reinstateSeller = (sellerId: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.admin.reinstateSeller, { sellerId }), { method: 'PATCH' });
export const getAdminProducts = (params: AdminListParams = {}) =>
  commerceRequest<any>(withQuery(ENDPOINTS.admin.products, params));
export const getAdminProduct = (productId: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.admin.product, { productId }));
export const blockAdminProduct = (productId: string, reason: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.admin.blockProduct, { productId }), { method: 'PATCH', body: { reason } });
export const unblockAdminProduct = (productId: string) =>
  commerceRequest<any>(buildPath(ENDPOINTS.admin.unblockProduct, { productId }), { method: 'PATCH' });
