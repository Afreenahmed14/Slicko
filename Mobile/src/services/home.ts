import { mockBestSellers, mockCategories, mockExclusive, mockFreshDrop, mockHero, mockInspiration, mockLookCatalog, mockOccasions, mockOffer, mockRecommendations, mockTrending } from '../data/devMock';
import type { Banner, Brand, Category, FreshDrop, HeroSlide, InspirationPost, Occasion, Product, Review, Rewards } from '../types/home';
import { ApiError, apiRequest, isApiConfigured } from './apiClient';
import { getDemoFashionProducts } from './demoProducts';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

export const getHeroSlides = () => load<HeroSlide[]>('/campaigns/hero', () => mockHero);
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
  const items = await load<Category[]>('/categories', () => mockCategories);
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
  ? load<Product[]>('/products/trending', () => mockTrending)
  : __DEV__
    ? demoProductsOr(mockTrending, (items) => [...items].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 12))
    : load<Product[]>('/products/trending');
export const getBestSellers = () => isApiConfigured()
  ? load<Product[]>('/products/best-sellers', () => mockBestSellers)
  : __DEV__
    ? demoProductsOr(mockBestSellers, (items) => [...items].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 12))
    : load<Product[]>('/products/best-sellers');
export const getRecommendations = () => isApiConfigured()
  ? load<Product[]>('/recommendations', () => mockRecommendations)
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
export const getExclusiveBanner = () => load<Banner>('/collections/exclusive', () => mockExclusive);
export const getOffer = () => load<Banner | null>('/offers/featured', () => mockOffer);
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
export const getBrands = () => load<Brand[]>('/brands', () => []);
export const getRewards = () => load<Rewards>('/me/rewards');

export type NewsletterResult = 'subscribed' | 'already_subscribed' | 'unsubscribed';
export async function subscribeNewsletter(email: string): Promise<NewsletterResult> {
  try {
    await apiRequest('/newsletter/subscriptions', { method: 'POST', body: { email, consent: true } });
    return 'subscribed';
  } catch (e) {
    if (e instanceof ApiError && e.status === 409) return 'already_subscribed';
    throw e;
  }
}
export async function unsubscribeNewsletter(email: string): Promise<NewsletterResult> {
  await apiRequest('/newsletter/subscriptions', { method: 'DELETE', body: { email } });
  return 'unsubscribed';
}
export const registerFreshDropReminder = (dropId: string) => apiRequest('/fresh-drops/' + dropId + '/notify', { method: 'POST' });
