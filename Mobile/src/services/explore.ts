import { mockAesthetics, mockBattles, mockBudget, mockCelebrity, mockCreators, mockFit, mockLooks, mockOccasionEdit, mockReels } from '../data/exploreMock';
import type { Battle, Creator, FitProduct, Look, Reel, Tile } from '../types/explore';
import { load } from './home';
import { isApiConfigured } from './apiClient';
import { getDemoFitProducts } from './demoProducts';

/** Backend-first; dev-only mock otherwise (see services/home.ts `load`). */
export const getLooks = () => load<Look[]>('/explore/style-of-the-day', () => mockLooks);
export const getReels = () => load<Reel[]>('/explore/reels', () => mockReels);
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
