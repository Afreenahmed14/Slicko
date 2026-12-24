const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '');

export function getToken() { return localStorage.getItem('slicko_token'); }
export function setSession(token, user) {
  if (token) localStorage.setItem('slicko_token', token);
  if (user) localStorage.setItem('slicko_user', JSON.stringify(user));
}
export function clearSession() {
  localStorage.removeItem('slicko_token');
  localStorage.removeItem('slicko_user');
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers, credentials: 'include' });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    if (response.status === 401) clearSession();
    throw new Error(payload.message || `Request failed (${response.status})`);
  }
  return payload;
}

export const loginApi = body => api('/auth/login', { method: 'POST', body: JSON.stringify(body) });
export const registerApi = body => api('/auth/register', { method: 'POST', body: JSON.stringify(body) });
export const getMe = () => api('/users/me');
export const getProductsApi = params => api(`/products?${new URLSearchParams(params || { limit: 48, sort: 'popular' })}`);
export const getProductApi = id => api(`/products/${id}`);
export const getCategoriesApi = () => api('/categories');
export const getCartApi = () => api('/cart');
export const addCartItemApi = (productId, quantity = 1) => api('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity }) });
export const updateCartItemApi = (productId, quantity) => api(`/cart/items/${productId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) });
export const removeCartItemApi = productId => api(`/cart/items/${productId}`, { method: 'DELETE' });
export const clearCartApi = () => api('/cart', { method: 'DELETE' });
export const getOrdersApi = () => api('/orders');
export const getTrackingApi = orderId => api(`/tracking/orders/${orderId}`);

export const adminApi = {
  partners: () => api('/admin/delivery/partners'),
  createPartner: body => api('/admin/delivery/partners', { method: 'POST', body: JSON.stringify(body) }),
  setPartnerStatus: (id, isActive) => api(`/admin/delivery/partners/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),
  unassigned: () => api('/admin/delivery/shipments/unassigned'),
  assign: (shipmentId, deliveryPartnerId) => api(`/admin/delivery/shipments/${shipmentId}/assign`, { method: 'POST', body: JSON.stringify({ deliveryPartnerId }) }),
  unassign: shipmentId => api(`/admin/delivery/shipments/${shipmentId}/assignment`, { method: 'DELETE' })
};
export const deliveryApi = {
  dashboard: () => api('/delivery/dashboard'),
  scan: body => api('/tracking/scan', { method: 'POST', body: JSON.stringify(body) })
};

export const mapProduct = p => {
  const imageList = (p.images || []).map(i => typeof i === 'string' ? i : i.url).filter(Boolean);
  const categoryName = typeof p.category === 'object' ? p.category?.name : '';
  return { ...p, id: p._id, title: p.name, thumbnail: p.thumbnail || imageList[0] || '', images: imageList, category: categoryName, parentCategory: categoryName, rating: p.rating || 0, sizes: [], collections: [] };
};

export const placeOrderApi = body => api('/orders', { method: 'POST', headers: { 'Idempotency-Key': `web-${Date.now()}-${Math.random().toString(36).slice(2,8)}` }, body: JSON.stringify(body) });
export const getMyAddressesApi = () => api('/users/me/addresses');
export const addAddressApi = body => api('/users/me/addresses', { method: 'POST', body: JSON.stringify(body) });
export const checkoutSummaryApi = () => api('/orders/checkout/summary');
export const getOrderApi = orderId => api(`/orders/${orderId}`);
