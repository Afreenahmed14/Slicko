/**
 * My Orders and SLICKO Balance. Backend first; DEV builds without a backend show sample data.
 * TODO(backend): confirm the two paths and response shapes below.
 */
import { ENDPOINTS } from '../config/endpoints';
import { commerceRequest, isDevMock } from './commerce/http';

export type OrderSummary = { id: string; productId: string; title: string; brand: string; variant: string; imageKey?: string; imageUrl?: string | null; total: number; status: 'On the way' | 'Delivered' | 'Cancelled'; date: string };
export type BalanceEntry = { id: string; title: string; amount: number; date: string };
export type Balance = { amount: number; entries: BalanceEntry[] };

const sampleOrders: OrderSummary[] = [
  { id: 'SAMPLE-1', productId: 'p1', title: 'Floral Maxi Dress', brand: 'Demo Label', variant: 'Size M, Rose', imageKey: 'prod-floral-dress', total: 2499, status: 'On the way', date: '14 Dec 2026' },
  { id: 'SAMPLE-2', productId: 'p2', title: 'Casual Jacket', brand: 'Demo Label', variant: 'Size L, Olive', imageKey: 'prod-casual-jacket', total: 3199, status: 'Delivered', date: '2 Dec 2026' },
  { id: 'SAMPLE-3', productId: 'b5', title: 'Everyday Sneakers', brand: 'Demo Studio', variant: 'Size 9, White', imageKey: 'cat-footwear', total: 2999, status: 'Delivered', date: '28 Nov 2026' },
];
const sampleBalance: Balance = { amount: 0, entries: [] };

export const getMyOrders = (): Promise<OrderSummary[]> =>
  isDevMock() ? Promise.resolve(sampleOrders) : commerceRequest<OrderSummary[]>(ENDPOINTS.profile.orders);
export const getBalance = (): Promise<Balance> =>
  isDevMock() ? Promise.resolve(sampleBalance) : commerceRequest<Balance>(ENDPOINTS.profile.balance);
