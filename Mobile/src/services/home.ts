import { mockBestSellers, mockCategories, mockExclusive, mockFreshDrop, mockHero, mockInspiration, mockLookCatalog, mockOccasions, mockOffer, mockRecommendations, mockTrending } from '../data/devMock';
import type { Banner, Brand, Category, FreshDrop, HeroSlide, InspirationPost, Occasion, Product, Review, Rewards } from '../types/home';
import { ApiError, apiRequest, isApiConfigured } from './apiClient';
import { getDemoFashionProducts } from './demoProducts';


const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

type ApiEnvelope<T> = { data?: T; success?: boolean };
const unwrap = <T,>(payload: ApiEnvelope<T> | T): T =>
  payload && typeof payload === 'object' && 'data' in (payload as object)
    ? (payload as ApiEnvelope<T>).data as T
    : payload as T;

const mapProduct = (raw: any): Product => {
  const images = Array.isArray(raw?.images) ? raw.images : [];
  const image = images.find((entry: any) => entry?.isPrimary) ?? images[0];
  return {
    id: String(raw?._id ?? raw?.id ?? ''),
    name: String(raw?.name ?? ''),
    price: Number(raw?.price ?? 0),
    currency: raw?.currency || 'INR',
    imageUrl: image?.url ?? raw?.imageUrl ?? null,
    imageKey: image?.publicId ?? raw?.imageKey,
    category: typeof raw?.category === 'object' ? raw.category?.slug ?? raw.category?.name : raw?.category,
    rating: typeof raw?.rating === 'number' ? raw.rating : undefined,
  };
};
const requestData = async <T,>(path: string, params?: Record<string, string | number>): Promise<T> =>
  unwrap(await apiRequest<ApiEnvelope<T> | T>(path, { params }));

/**
 * Backend first. Product catalogue sections use the public demo catalogue when
 * no backend is configured; other sections retain their existing dev-only mocks.
 */
export async function load<T>(path: string, mock?: () => T, params?: Record<string, string | number>): Promise<T> {
  if (isApiConfigured()) return apiRequest<T>(path, { params });
  if (__DEV__ && mock) {
    await delay(350);
    return mock();
  }
  throw new ApiError('NOT_CONFIGURED', 'API not configured');
}

export const getHeroSlides = async (): Promise<HeroSlide[]> => {
  if (!isApiConfigured()) return load<HeroSlide[]>('/campaigns/hero', () => mockHero);
  const payload = await requestData<{ campaigns?: any[] }>('/homepage/campaigns', { placement: 'hero' });
  return (payload.campaigns ?? []).map((item) => ({
    id: String(item._id), title: item.title, subtitle: item.description || item.eyebrow || '',
    cta: item.ctaText || 'Shop Now', collection: item.ctaLink || '',
    imageUrl: item.mobileImage || item.desktopImage || null,
  }));
};
const CATEGORY_IMAGE_KEYS: Record<string, string> = {
  women: 'cat-women', men: 'cat-men', kids: 'cat-kids', 'kids-baby': 'cat-kids',
  watches: 'cat-watches', footwear: 'cat-footwear', shoes: 'cat-footwear',
  bags: 'cat-bags', beauty: 'cat-beauty',
};

const OCCASION_IMAGE_KEYS: Record<string, string> = {
  everyday: 'occ-everyday', casual: 'occ-everyday', party: 'occ-party',
  'party-events': 'occ-party', work: 'occ-work', workwear: 'occ-work',
  vacation: 'occ-vacation', resort: 'occ-vacation',
};

const slug = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const getCategories = async () => {
  // const items = isApiConfigured()
  const items: Category[] = isApiConfigured()
    ? await requestData<{ categories: any[] }>('/categories', { type: 'category', parent: 'root' }).then((r) => r.categories ?? []).then((rows) => rows.map((row) => ({
        id: String(row._id), name: row.name, imageUrl: row.imageUrl || null,
      })))
    : await load<Category[]>('/categories', () => mockCategories);
  return items.map((item) => ({
    ...item,
    imageKey: item.imageKey ?? CATEGORY_IMAGE_KEYS[slug(item.id)] ?? CATEGORY_IMAGE_KEYS[slug(item.name)],
  }));
};
// Keep the real SLICKO backend as the source of truth whenever it is configured.
// Without it, load actual image URLs from the free DummyJSON demo catalogue.
const demoProductsOr = async (fallback: Product[], sort: (items: Product[]) => Product[]) => {
  try { return sort(await getDemoFashionProducts()); }
  catch { return fallback; } // bundled local imageKeys keep cards visible offline
};
export const getTrending = () => isApiConfigured()
  ? requestData<{ products: any[] }>('/products/trending', { limit: 12 }).then((r) => (r.products ?? []).map(mapProduct))
  : __DEV__
    ? demoProductsOr(mockTrending, (items) => [...items].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 12))
    : load<Product[]>('/products/trending');
export const getBestSellers = () => isApiConfigured()
  ? requestData<{ products: any[] }>('/homepage/best-sellers', { limit: 12 }).then((r) => (r.products ?? []).map(mapProduct))
  : __DEV__
    ? demoProductsOr(mockBestSellers, (items) => [...items].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 12))
    : load<Product[]>('/products/best-sellers');
export const getRecommendations = () => isApiConfigured()
  ? apiRequest<any>('/products/recommended').then((r) => {
      const payload = unwrap<any>(r);
      const rows = Array.isArray(payload) ? payload : payload?.products ?? [];
      return rows.map(mapProduct);
    })
  : __DEV__
    ? demoProductsOr(mockRecommendations, (items) => [...items].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 12))
    : load<Product[]>('/recommendations');
export const getOccasions = async () => {
  const items = await load<Occasion[]>('/occasions', () => mockOccasions);
  return items.map((item) => ({
    ...item,
    imageKey: item.imageKey ?? OCCASION_IMAGE_KEYS[slug(item.id)] ?? OCCASION_IMAGE_KEYS[slug(item.name)],
  }));
};
export const getExclusiveBanner = async (): Promise<Banner> => {
  if (!isApiConfigured()) return load<Banner>('/collections/exclusive', () => mockExclusive);
  const payload = await requestData<{ collections?: any[] }>('/homepage/collections');
  const item = (payload.collections ?? [])[0];
  if (!item) throw new ApiError('HTTP', 'No published homepage collection is available', 404);
  return { id: String(item._id), title: item.name, subtitle: item.description || '', cta: 'Explore', collection: item.slug, imageUrl: item.imageUrl || null };
};
export const getOffer = async (): Promise<Banner | null> => {
  if (!isApiConfigured()) return load<Banner | null>('/offers/featured', () => mockOffer);
  const payload = await requestData<{ offers?: any[] }>('/homepage/offers');
  const item = (payload.offers ?? [])[0];
  return item ? { id: String(item._id), title: item.name, subtitle: item.description || '', cta: 'Shop Now', collection: item.ctaLink || '', imageUrl: item.bannerImage || null } : null;
};
export const getInspiration = async () => {
  const items = await load<InspirationPost[]>('/inspiration', () => mockInspiration);
  return items.map((item) => {
    const descriptor = slug(`${item.category}-${item.title}`);
    const fallback = descriptor.includes('work') || descriptor.includes('power') ? 'x-occ-office'
      : descriptor.includes('party') || descriptor.includes('evening') ? 'x-occ-party'
      : descriptor.includes('resort') || descriptor.includes('summer') || descriptor.includes('linen') ? 'x-look-brunch'
      : descriptor.includes('street') || descriptor.includes('monochrome') ? 'x-aes-street'
      : undefined; // unrelated or repeated photos are worse than the placeholder
    return { ...item, imageKey: item.imageKey ?? fallback };
  });
};
export const getFreshDrop = () => load<FreshDrop | null>('/fresh-drops/next', mockFreshDrop);
export const getLookCatalog = () => isApiConfigured()
  ? load<Product[]>('/products/look-catalog', () => mockLookCatalog)
  : __DEV__
    ? demoProductsOr(mockLookCatalog, (items) => items)
    : load<Product[]>('/products/look-catalog');
/** Real data only — no mock for reviews, brands or rewards (never fabricate customer content/balances). */
export const getReviews = () => load<Review[]>('/reviews/gallery', () => []);
export const getBrands = async (): Promise<Brand[]> => {
  if (!isApiConfigured()) return load<Brand[]>('/brands', () => []);
  const payload = await requestData<{ brands?: any[] }>('/homepage/brands');
  return (payload.brands ?? []).map((item) => ({ id: String(item._id), name: item.name, logoUrl: item.logo }));
};
export const getRewards = () => load<Rewards>('/me/rewards');

export type NewsletterResult = 'subscribed' | 'already_subscribed' | 'unsubscribed';
export async function subscribeNewsletter(email: string): Promise<NewsletterResult> {
  try {
    await apiRequest('/newsletter/subscribe', { method: 'POST', body: { email } });
    return 'subscribed';
  } catch (e) {
    if (e instanceof ApiError && e.status === 409) return 'already_subscribed';
    throw e;
  }
}
export async function unsubscribeNewsletter(email: string): Promise<NewsletterResult> {
  throw new ApiError('HTTP', 'Newsletter unsubscribe is not available in the backend yet', 501);
}
export const registerFreshDropReminder = (dropId: string) => apiRequest('/fresh-drops/' + dropId + '/notify', { method: 'POST' });
