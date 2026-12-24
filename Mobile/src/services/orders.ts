import { ENDPOINTS, buildPath } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { CreateOrderInput, Order, OrderStatusInfo } from '../types/checkout';
import { ApiError } from './apiClient';
import { commerceRequest, isDevMock } from './commerce/http';

type BackendOrderDocument = {
  _id: string; orderNumber: string; orderStatus: string; paymentStatus: string; paymentMethod: string;
  shippingAddress: { label?: string; fullName: string; phone: string; line1: string; line2?: string; landmark?: string; city: string; state: string; postalCode: string; country?: string };
  items: Array<{ _id?: string; product?: string | null; seller: string; productName: string; slug?: string; sku?: string; image?: string; unitPrice: number; mrp?: number; quantity: number; lineTotal: number }>;
  subtotal: number; deliveryFee: number; totalAmount: number; currency?: string; createdAt: string; deliveredAt?: string | null;
};

const normalizeOrder = (row: BackendOrderDocument): Order => {
  const groups = new Map<string, import('../types/cart').SellerGroup>();
  for (const item of row.items || []) {
    const sellerId = String(item.seller || 'unknown');
    if (!groups.has(sellerId)) groups.set(sellerId, {
      sellerId, sellerName: 'SLICKO Seller', items: [],
      delivery: { charge: 0, estimatedDelivery: null, freeDeliveryThreshold: null, amountToFreeDelivery: null },
    });
    const mrp = Number(item.mrp ?? item.unitPrice);
    groups.get(sellerId)!.items.push({
      id: String(item._id || item.product || `${sellerId}-${item.productName}`),
      productId: String(item.product || ''), name: item.productName, imageUrl: item.image || null,
      price: Number(item.unitPrice), mrp, quantity: item.quantity,
      discountPercent: mrp > item.unitPrice ? Math.round(((mrp - item.unitPrice) / mrp) * 100) : 0,
      inStock: true,
    });
  }
  const subtotal = Number(row.subtotal || 0);
  const mrpTotal = (row.items || []).reduce((sum, item) => sum + Number(item.mrp ?? item.unitPrice) * item.quantity, 0);
  const a = row.shippingAddress;
  return {
    orderId: row._id, status: row.orderStatus as Order['status'],
    paymentStatus: row.paymentStatus as Order['paymentStatus'],
    paymentMethod: row.paymentMethod as Order['paymentMethod'],
    address: {
      id: '', fullName: a.fullName, mobile: a.phone, pincode: a.postalCode,
      houseNo: a.line1, street: a.line2 || '', landmark: a.landmark || null,
      city: a.city, state: a.state,
      type: a.label?.toLowerCase() === 'work' ? 'work' : a.label?.toLowerCase() === 'other' ? 'other' : 'home',
      isDefault: false,
    },
    sellers: [...groups.values()],
    pricing: {
      totalMrp: Number(mrpTotal.toFixed(2)),
      productDiscount: Number(Math.max(0, mrpTotal - subtotal).toFixed(2)),
      couponDiscount: 0, deliveryCharges: Number(row.deliveryFee || 0), otherCharges: 0,
      payable: Number(row.totalAmount || 0), totalSavings: Number(Math.max(0, mrpTotal - subtotal).toFixed(2)),
    },
    currency: row.currency || 'INR', placedAt: row.createdAt,
  };
};

/** POST /orders → backend-created order. */
export const createOrder = async (input: CreateOrderInput): Promise<Order> => {
  if (isDevMock()) throw new ApiError('NOT_CONFIGURED', 'No backend is connected, so an order can’t be placed.');
  const { idempotencyKey, ...body } = input;
  const result = await commerceRequest<{ order: BackendOrderDocument }>(ENDPOINTS.orders.create, {
    method: 'POST', body, headers: { 'Idempotency-Key': idempotencyKey },
  });
  return normalizeOrder(result.order);
};

/** GET /orders/:orderId → backend order details. */
export const getOrderDetails = async (orderId: string): Promise<Order> => {
  if (isDevMock()) throw new ApiError('NOT_CONFIGURED', 'No backend is connected.');
  const result = await commerceRequest<{ order: BackendOrderDocument }>(buildPath(ENDPOINTS.orders.details, { orderId }));
  return normalizeOrder(result.order);
};

/** GET /tracking/orders/:orderId → current order status and real shipment timelines. */
export type ShipmentTimelineEvent = { status: string; location: string; note: string; occurredAt: string };
export type ShipmentTracking = { trackingNumber: string; type: 'forward' | 'return'; vendorId: string | null; status: string; qr: string; timeline: ShipmentTimelineEvent[] };
export type OrderTracking = { orderStatus: string; shipment: ShipmentTracking | null; shipments: ShipmentTracking[] };

export const getOrderStatus = async (orderId: string): Promise<OrderStatusInfo & { shipments: ShipmentTracking[] }> => {
  if (isDevMock()) throw new ApiError('NOT_CONFIGURED', 'No backend is connected.');
  const [tracking, order] = await Promise.all([
    commerceRequest<OrderTracking>(buildPath(ENDPOINTS.orders.tracking, { orderId })),
    getOrderDetails(orderId),
  ]);
  return { orderId, status: tracking.orderStatus as OrderStatusInfo['status'], paymentStatus: order.paymentStatus, updatedAt: undefined, shipments: tracking.shipments };
};

/** POST /orders/:orderId/cancel → cancellation is allowed only by backend order rules. */
export const cancelOrder = (orderId: string, reason: string) => {
  if (isDevMock()) return Promise.reject(new ApiError('NOT_CONFIGURED', 'No backend is connected.'));
  return commerceRequest<{ order: Record<string, unknown> }>(
    `${buildPath(ENDPOINTS.orders.cancel, { orderId })}`,
    { method: 'POST', body: { reason } },
  );
};

/** GET /orders → paginated orders belonging only to the authenticated customer. */
export type BackendOrder = {
  _id: string; orderNumber: string; orderStatus: string; paymentStatus: string;
  paymentMethod: string; items: Array<{ product?: string | null; productName: string; slug?: string; sku?: string; image?: string; unitPrice: number; mrp?: number; quantity: number; lineTotal: number }>;
  shippingAddress: Record<string, unknown>; subtotal: number; deliveryFee: number; totalAmount: number;
  currency: string; createdAt: string; deliveredAt?: string | null; cancelledAt?: string | null;
};
export type MyOrdersResponse = { orders: BackendOrder[]; pagination: { page: number; limit: number; total: number; totalPages: number } };

export const getMyOrders = (page = 1, limit = 20): Promise<MyOrdersResponse> => {
  if (isDevMock()) return Promise.reject(new ApiError('NOT_CONFIGURED', 'Connect the SLICKO backend to load real orders.'));
  return commerceRequest<MyOrdersResponse>(ENDPOINTS.orders.list, { params: { page, limit } });
};

/** DEV ONLY: clearly-labelled preview of the confirmation screen (`isDevPreview: true`, status "preview"). */
export const getDevPreviewOrder = (addressId: string): Promise<Order> =>
  isDevMock() ? dev.devPreviewOrder(addressId) : Promise.reject(new ApiError('NOT_CONFIGURED', 'Dev preview is only available in development builds without a backend.'));
