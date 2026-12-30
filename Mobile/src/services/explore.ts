import { mockAesthetics, mockBattles, mockBudget, mockCelebrity, mockCreators, mockFit, mockLooks, mockOccasionEdit } from '../data/exploreMock';
import type { Battle, Creator, FitProduct, Look, Reel, Tile } from '../types/explore';
import { load } from './home';
import { ApiError, apiRequest, isApiConfigured } from './apiClient';
import { ENDPOINTS } from '../config/endpoints';
import { getDemoFitProducts } from './demoProducts';

/** Other Explore sections retain their existing development data behaviour. */
export const getLooks = () => load<Look[]>('/explore/style-of-the-day', () => mockLooks);

/**
 * Vibes reels and product combinations are supplied by the SLICKO backend.
 * Pixabay credentials and video discovery remain server-side; the mobile UI and
 * existing Reel contract are intentionally unchanged.
 */
/** Fetch published SLICKO reels, including their real catalogue product combinations. */
export const getReels = async (): Promise<Reel[]> => {
  if (!isApiConfigured()) {
    throw new ApiError(
      'NOT_CONFIGURED',
      'SLICKO Vibes needs the SLICKO backend. Configure EXPO_PUBLIC_API_BASE_URL to load published reels and real product combos.',
    );
  }
  const payload = await apiRequest<unknown>(ENDPOINTS.explore.reels);
  let rows: unknown;
  if (Array.isArray(payload)) rows = payload;
  else if (payload && typeof payload === 'object') {
    const body = payload as { data?: unknown; reels?: unknown };
    if (Array.isArray(body.data)) rows = body.data;
    else if (body.data && typeof body.data === 'object' && Array.isArray((body.data as { reels?: unknown }).reels)) {
      rows = (body.data as { reels: unknown[] }).reels;
    } else if (Array.isArray(body.reels)) rows = body.reels;
  }
  if (!Array.isArray(rows)) throw new ApiError('PARSE', 'The Vibes API response must contain a reels array.');
  return rows.filter((item): item is Reel => {
    if (!item || typeof item !== 'object') return false;
    const reel = item as Partial<Reel>;
    return typeof reel.id === 'string'
      && reel.id.length > 0
      && typeof reel.title === 'string'
      && typeof reel.views === 'number'
      && Array.isArray(reel.products)
      && reel.products.every((product) => product && typeof product.id === 'string' && product.id.length > 0);
  });
};

export const getOccasionEdit = () => load<Tile[]>('/explore/occasions', () => mockOccasionEdit);
export const getAesthetics = () => load<Tile[]>('/explore/aesthetics', () => mockAesthetics);
export const getCelebrityStyle = () => load<Tile[]>('/explore/celebrity-style', () => mockCelebrity);
export const getCreators = () => load<Creator[]>('/explore/creators', () => mockCreators);
export const getCompleteTheFit = () => isApiConfigured()
  ? load<FitProduct[]>('/explore/complete-the-fit', () => mockFit)
  : __DEV__
    ? getDemoFitProducts().catch(() => mockFit)
    : load<FitProduct[]>('/explore/complete-the-fit');
export const getBudgetCollections = () => load<Tile[]>('/explore/budget', () => mockBudget);
export const getBattles = () => load<Battle[]>('/explore/battles', () => mockBattles);
export const getReel = async (id: string): Promise<Reel | undefined> => (await getReels()).find((r) => r.id === id);
