import { ENDPOINTS } from '../config/endpoints';
import { isApiConfigured } from './apiClient';
import { commerceRequest } from './commerce/http';

/** GET /notifications/unread-count → { count: number }. Returns 0 when no backend is configured (never a fake count). */
export async function getUnreadNotificationCount(): Promise<number> {
  if (!isApiConfigured()) return 0;
  const r = await commerceRequest<{ count?: number } | number>(ENDPOINTS.notifications.unreadCount);
  const n = typeof r === 'number' ? r : r?.count;
  return typeof n === 'number' && n > 0 ? Math.floor(n) : 0;
}
