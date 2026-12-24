import { mockAesthetics, mockBattles, mockBudget, mockCelebrity, mockCreators, mockFit, mockLooks, mockOccasionEdit } from '../data/exploreMock';
import type { Battle, Creator, FitProduct, Look, Reel, Tile } from '../types/explore';
import { load } from './home';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiError, apiRequest, isApiConfigured } from './apiClient';
import { ENDPOINTS } from '../config/endpoints';
import { getDemoFashionProducts, getDemoFitProducts } from './demoProducts';

/** Other Explore sections retain their existing development data behaviour. */
export const getLooks = () => load<Look[]>('/explore/style-of-the-day', () => mockLooks);

/**
 * Pixabay's free video API is used for Vibes while the SLICKO reels backend is not ready.
 * The API key is read from EXPO_PUBLIC_PIXABAY_API_KEY for local development only.
 * EXPO_PUBLIC values are bundled into the app and are NOT secret; move this request
 * behind the SLICKO backend before a public production release.
 */
type PixabayVideoHit = {
  id: number;
  tags?: string;
  duration?: number;
  pageURL?: string;
  user?: string;
  views?: number;
  videos?: {
    medium?: { url?: string; thumbnail?: string; width?: number; height?: number };
    small?: { url?: string; thumbnail?: string; width?: number; height?: number };
    tiny?: { url?: string; thumbnail?: string; width?: number; height?: number };
  };
};
type PixabayResponse = { hits?: PixabayVideoHit[]; totalHits?: number };

const PIXABAY_CACHE_KEY = 'slicko:vibes:pixabay:fashion:v2';
const PIXABAY_CACHE_TTL = 24 * 60 * 60 * 1000;

/**
 * Temporary frontend catalogue adapter. Keep this function as the single switch point:
 * when the SLICKO catalogue endpoint is ready, the backend feed already takes priority
 * in getReels() and this temporary adapter is no longer used.
 *
 * DummyJSON records are preview-only: they are not SLICKO seller inventory and must not
 * be sent to the SLICKO cart. Picks are stable per reel (not random on each render).
 */
function stableHash(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function pickForReel<T>(items: T[], seed: number, offset = 0): T | undefined {
  if (!items.length) return undefined;
  return items[(seed + offset) % items.length];
}

function buildTemporaryOutfit(reelId: string, tags: string, catalogue: Awaited<ReturnType<typeof getDemoFashionProducts>>) {
  const seed = stableHash(reelId);
  const words = tags.toLowerCase();
  const mens = /\b(men|mens|male)\b/.test(words);
  const womens = /\b(women|womens|woman|female)\b/.test(words);
  const matchesAudience = (category = '') => {
    const slug = category.toLowerCase();
    if (mens && !womens) return /mens|men's/.test(slug);
    if (womens && !mens) return /womens|women's|^tops$/.test(slug);
    return true;
  };
  const clothing = catalogue.filter((p) => p.slot === 'clothing' && matchesAudience(p.category));
  const footwear = catalogue.filter((p) => p.slot === 'footwear' && matchesAudience(p.category));
  const bags = catalogue.filter((p) => p.slot === 'bags');
  const accessories = catalogue.filter((p) => p.slot === 'accessories' && !/beauty|skin-care/.test(p.category ?? ''));

  // A reel gets a coherent set of available fashion slots. If a category has no items,
  // skip that slot instead of inventing a product or repeating an unrelated item.
  const chosen = [
    pickForReel(clothing, seed),
    pickForReel(footwear, seed, 1),
    pickForReel(womens ? bags : [], seed, 2),
    pickForReel(accessories, seed, 3),
  ].filter((item): item is (typeof catalogue)[number] => !!item);
  const unique = chosen.filter((item, index) => chosen.findIndex((candidate) => candidate.id === item.id) === index);
  return unique;
}

async function getPixabayReels(): Promise<Reel[]> {
  const key = process.env.EXPO_PUBLIC_PIXABAY_API_KEY?.trim();
  if (!key) {
    throw new ApiError(
      'NOT_CONFIGURED',
      'Add EXPO_PUBLIC_PIXABAY_API_KEY to your mobile .env to load free Pixabay fashion videos.',
    );
  }

  // Pixabay requires API responses to be cached for at least 24 hours.
  try {
    const cached = await AsyncStorage.getItem(PIXABAY_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as { savedAt?: number; reels?: Reel[] };
      if (
        typeof parsed.savedAt === 'number'
        && Date.now() - parsed.savedAt < PIXABAY_CACHE_TTL
        && Array.isArray(parsed.reels)
      ) return parsed.reels;
    }
  } catch {
    // A corrupt cache should not prevent a fresh request.
  }

  const params = new URLSearchParams({
    key,
    q: 'fashion outfit model',
    lang: 'en',
    video_type: 'film',
    category: 'fashion',
    min_width: '360',
    min_height: '640',
    order: 'popular',
    safesearch: 'true',
    per_page: '50',
  });
  const response = await fetch(`https://pixabay.com/api/videos/?${params.toString()}`);
  if (!response.ok) {
    const message = response.status === 429
      ? 'Pixabay rate limit reached. Cached videos will be available after the cache is populated.'
      : `Pixabay video request failed (${response.status}). Check your API key and connection.`;
    throw new ApiError('HTTP', message, response.status);
  }

  const payload = await response.json() as PixabayResponse;
  const hits = Array.isArray(payload.hits) ? payload.hits : [];

  // Fetch the external fashion catalogue once, then associate a stable set of products
  // with each reel. If the catalogue provider is unavailable, videos still remain usable.
  let catalogue: Awaited<ReturnType<typeof getDemoFashionProducts>> = [];
  try {
    catalogue = await getDemoFashionProducts();
  } catch {
    catalogue = [];
  }

  const reels: Reel[] = hits.flatMap((hit) => {
    const rendition = hit.videos?.small?.url
      ? hit.videos.small
      : hit.videos?.medium?.url
        ? hit.videos.medium
        : hit.videos?.tiny;
    if (!rendition?.url) return [];

    const creator = (hit.user || 'Pixabay creator').trim();
    const rawTags = hit.tags || 'Fashion inspiration';
    const title = rawTags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
      .slice(0, 3)
      .join(' · ') || 'Fashion inspiration';
    const id = `pixabay-${hit.id}`;
    const products = buildTemporaryOutfit(id, rawTags, catalogue);

    return [{
      id,
      title,
      views: typeof hit.views === 'number' ? hit.views : 0,
      durationSec: typeof hit.duration === 'number' ? hit.duration : undefined,
      category: 'Streetwear' as const,
      videoUrl: rendition.url,
      imageUrl: rendition.thumbnail || hit.videos?.medium?.thumbnail || hit.videos?.tiny?.thumbnail || null,
      caption: `Stock video via Pixabay · Creator: ${creator}`,
      creator: { id: `pixabay-creator-${hit.id}`, name: creator, handle: 'Pixabay' },
      outfit: products.length ? {
        name: `${title.split(' · ')[0]} Edit`,
        description: 'A style-inspired combination from a temporary external fashion catalogue. These products are not verified as the exact garments worn in this stock video.',
      } : null,
      products,
    }];
  });

  try {
    await AsyncStorage.setItem(PIXABAY_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), reels }));
  } catch {
    // Playback can still proceed if device storage is unavailable.
  }
  return reels;
}

/**
 * Backend takes priority when configured. During frontend-only development, Pixabay
 * provides video and the temporary external fashion catalogue supplies preview-only outfit
 * picks. Once the SLICKO backend returns reel.products, its real catalogue records take over.
 */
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
