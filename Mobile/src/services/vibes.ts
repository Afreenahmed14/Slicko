/**
 * Vibes services. Backend first; nothing here fabricates data.
 *  - Reels come from the existing `getReels()` (services/explore.ts).
 *  - Combo products are the reel's own `products`, enriched through the EXISTING product-details
 *    service (sizes, colours, stock, MRP) — no second catalogue.
 *  - Recommended reels / like / follow are backend endpoints (config/endpoints.ts → vibes).
 *    Without a backend they throw NOT_CONFIGURED and the UI hides or disables the feature.
 */
import { ENDPOINTS, buildPath } from '../config/endpoints';
import type { Reel } from '../types/explore';
import type { Product } from '../types/home';
import type { ComboLine } from '../types/vibes';
import { ApiError, isApiConfigured } from './apiClient';
import { commerceRequest } from './commerce/http';
import { getProductDetails } from './productDetails';

/** Backend-recommended reels for a reel. Never padded with unrelated reels. */
export async function getRecommendedReels(reelId: string): Promise<Reel[]> {
  if (!isApiConfigured()) throw new ApiError('NOT_CONFIGURED', 'Recommendations need the backend');
  const list = await commerceRequest<Reel[]>(buildPath(ENDPOINTS.vibes.recommendedReels, { reelId }));
  const clean = (Array.isArray(list) ? list : []).filter((r) => r && r.id !== reelId);
  rememberReels(clean);
  return clean;
}

/** Loads live details for every outfit product in parallel; one failure never blocks the others. */
export async function getComboLines(products: Product[]): Promise<ComboLine[]> {
  return Promise.all(
    products.map(async (product): Promise<ComboLine> => {
      try {
        return { product, details: await getProductDetails(product.id), detailsFailed: false };
      } catch {
        // With a backend, an unreadable product is treated as unavailable (safer than guessing stock/sizes).
        // In a dev build without a backend there is no catalogue to ask, so the bare product is used.
        return { product, details: null, detailsFailed: isApiConfigured() };
      }
    }),
  );
}

export const setReelLike = (reelId: string, liked: boolean) =>
  commerceRequest<{ liked: boolean; likes?: number }>(buildPath(ENDPOINTS.vibes.like, { reelId }), { method: liked ? 'POST' : 'DELETE' });

export const setCreatorFollow = (creatorId: string, following: boolean) =>
  commerceRequest<{ following: boolean }>(buildPath(ENDPOINTS.vibes.follow, { creatorId }), { method: following ? 'POST' : 'DELETE' });

/** Reels seen via the API (e.g. recommendations) so the pager can open one that is not in the main feed. */
const known = new Map<string, Reel>();
export const rememberReels = (reels: Reel[]) => reels.forEach((r) => known.set(r.id, r));
export const recallReel = (id: string) => known.get(id);
