/**
 * My Orders and SLICKO Balance. Backend first; DEV builds without a backend show sample data.
 * TODO(backend): confirm the two paths and response shapes below.
 */
import { ENDPOINTS } from '../config/endpoints';
import { commerceRequest, isDevMock } from './commerce/http';

export type OrderSummary = { id: string; productId: string; title: string; brand: string; variant: string; imageKey?: string; imageUrl?: string | null; total: number; status: 'On the way' | 'Delivered' | 'Cancelled'; date: string };
export type BalanceEntry = { id: string; title: string; amount: number; date: string };
export type Balance = { amount: number; entries: BalanceEntry[] };

const sampleBalance: Balance = { amount: 0, entries: [] };

const toOrderSummary = (order: import('./orders').BackendOrder): OrderSummary | null => {
  const first = order.items?.[0];
  if (!first) return null;
  const status: OrderSummary['status'] =
    order.orderStatus === 'delivered' ? 'Delivered' :
    order.orderStatus === 'cancelled' ? 'Cancelled' : 'On the way';
  return {
    id: order._id,
    productId: first.product || order._id,
    title: first.productName,
    brand: '',
    variant: `Qty ${first.quantity}`,
    imageUrl: first.image || null,
    total: Number(order.totalAmount || 0),
    status,
    date: new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  };
};

export const getMyOrders = async (): Promise<OrderSummary[]> => {
  if (isDevMock()) throw new Error('Connect the SLICKO backend to load real orders.');
  const result = await import('./orders').then(({ getMyOrders: load }) => load());
  return result.orders.map(toOrderSummary).filter((order): order is OrderSummary => order !== null);
};
export const getBalance = (): Promise<Balance> =>
  isDevMock() ? Promise.resolve(sampleBalance) : commerceRequest<Balance>(ENDPOINTS.profile.balance);
