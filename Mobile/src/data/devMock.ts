/**
 * DEVELOPMENT MOCK DATA — used ONLY when `__DEV__` is true and no backend is configured.
 * Never shipped to production builds (services/home.ts gates it). Contains no
 * customer data, reviews, balances or brand names.
 */
import type { Banner, Category, FreshDrop, HeroSlide, InspirationPost, Occasion, Product } from '../types/home';

export const mockHero: HeroSlide[] = [
  { id: 'h1', title: 'New Arrivals', subtitle: 'Fresh Styles for a New Season', cta: 'Shop Now', collection: 'new-arrivals', imageKey: 'hero-new-arrivals' },
  { id: 'h2', title: 'Luxe', subtitle: 'Elevated essentials, impeccably made', cta: 'Discover Luxe', collection: 'luxe', imageKey: 'hero-luxe' },
  { id: 'h3', title: 'Winter Edit', subtitle: 'Layer up in style', cta: 'Shop Winterwear', collection: 'winterwear', imageKey: 'hero-winter' },
];

export const mockCategories: Category[] = [
  { id: 'women', name: 'Women', imageKey: 'cat-women' },
  { id: 'men', name: 'Men', imageKey: 'cat-men' },
  { id: 'kids', name: 'Kids & Baby', imageKey: 'cat-kids' },
  { id: 'watches', name: 'Watches', imageKey: 'cat-watches' },
  { id: 'footwear', name: 'Footwear', imageKey: 'cat-footwear' },
  { id: 'bags', name: 'Bags', imageKey: 'cat-bags' },
  { id: 'beauty', name: 'Beauty', imageKey: 'cat-beauty' },
];

const P = (id: string, name: string, price: number, extra: Partial<Product> = {}): Product => ({ id, name, price, currency: 'INR', ...extra });

export const mockTrending: Product[] = [
  P('p1', 'Floral Maxi Dress', 2499, { badge: 'Trending', imageKey: 'prod-floral-dress' }),
  P('p2', 'Casual Jacket', 3199, { badge: 'Bestseller', imageKey: 'prod-casual-jacket' }),
  P('p3', 'Knit Sweater', 1899, { badge: 'New In', imageKey: 'prod-knit-sweater' }),
  P('p4', 'Oversized Hoodie', 2299, { badge: 'Hot Pick', imageKey: 'prod-oversized-hoodie' }),
  P('p5', 'Linen Shirt', 1599, { badge: 'Trending', imageKey: 'prod-casual-jacket' }),
];
export const mockBestSellers: Product[] = [
  P('b1', 'Classic Trench Coat', 5499, { badge: 'Bestseller', imageKey: 'prod-casual-jacket' }),
  P('b2', 'Slim Fit Chinos', 1799, { badge: 'Bestseller', imageKey: 'prod-casual-jacket' }),
  P('b3', 'Satin Slip Dress', 2799, { badge: 'Bestseller', imageKey: 'prod-floral-dress' }),
  P('b4', 'Leather Tote', 4299, { badge: 'Bestseller', imageKey: 'cat-bags' }),
  P('b5', 'Everyday Sneakers', 2999, { badge: 'Bestseller', imageKey: 'cat-footwear' }),
];
export const mockRecommendations: Product[] = [
  P('r1', 'Pleated Midi Skirt', 1999, { imageKey: 'prod-floral-dress' }), P('r2', 'Denim Jacket', 3499, { imageKey: 'prod-casual-jacket' }), P('r3', 'Ribbed Tank Top', 799, { imageKey: 'prod-floral-dress' }),
  P('r4', 'Wide-Leg Trousers', 2199, { imageKey: 'prod-casual-jacket' }), P('r5', 'Wrap Blouse', 1699, { imageKey: 'prod-floral-dress' }), P('r6', 'Cargo Joggers', 1899, { imageKey: 'prod-casual-jacket' }),
];
export const mockLookCatalog: Product[] = [
  P('c1', 'Tailored Blazer', 4999, { slot: 'clothing', imageKey: 'prod-casual-jacket' }), P('c2', 'Silk Shirt', 2799, { slot: 'clothing', imageKey: 'prod-casual-jacket' }), P('c3', 'Midi Dress', 3299, { slot: 'clothing', imageKey: 'prod-floral-dress' }),
  P('f1', 'Block Heels', 3499, { slot: 'footwear', imageKey: 'cat-footwear' }), P('f2', 'White Sneakers', 2599, { slot: 'footwear', imageKey: 'cat-footwear' }), P('f3', 'Leather Loafers', 3899, { slot: 'footwear', imageKey: 'cat-footwear' }),
  P('g1', 'Structured Handbag', 4599, { slot: 'bags', imageKey: 'cat-bags' }), P('g2', 'Mini Crossbody', 2399, { slot: 'bags', imageKey: 'cat-bags' }), P('g3', 'Canvas Tote', 1499, { slot: 'bags', imageKey: 'cat-bags' }),
  P('a1', 'Gold Hoops', 999, { slot: 'accessories' }), P('a2', 'Silk Scarf', 1299, { slot: 'accessories' }), P('a3', 'Aviator Sunglasses', 1899, { slot: 'accessories' }),
];
export const mockOccasions: Occasion[] = [
  { id: 'everyday', name: 'Everyday', imageKey: 'occ-everyday' },
  { id: 'party', name: 'Party & Events', imageKey: 'occ-party' },
  { id: 'workwear', name: 'Workwear', imageKey: 'occ-work' },
  { id: 'vacation', name: 'Vacation', imageKey: 'occ-vacation' },
];
export const mockExclusive: Banner = {
  id: 'ex1', title: 'Exclusive Collections', subtitle: 'Curated styles for every mood', cta: 'Explore Collections', collection: 'exclusive', imageKey: 'banner-exclusive',
};
export const mockOffer: Banner = {
  id: 'of1', title: 'Exclusive Deals', subtitle: 'Members-only offers on the season’s best', cta: 'View Offers', collection: 'offers', imageKey: 'banner-offer',
};
export const mockInspiration: InspirationPost[] = [
  { id: 'i1', title: 'Monochrome Mornings', aspect: 1.35, category: 'Street Style', imageKey: 'x-aes-street' },
  { id: 'i2', title: 'Summer Linen Edit', aspect: 0.95, category: 'Resort', imageKey: 'x-look-brunch' },
  { id: 'i3', title: 'Power Dressing', aspect: 1.15, category: 'Workwear', imageKey: 'x-occ-office' },
  { id: 'i4', title: 'Evening Glow', aspect: 1.5, category: 'Party', imageKey: 'x-occ-party' },
  { id: 'i5', title: 'Weekend Layers', aspect: 1.0, category: 'Casual', imageKey: 'x-look-campus' },
  { id: 'i6', title: 'Soft Tailoring', aspect: 1.3, category: 'Workwear', imageKey: 'x-aes-oldmoney' },
];
/** Computed relative to "now" so the dev countdown is never a hardcoded date. */
export const mockFreshDrop = (): FreshDrop => ({
  id: 'd1', title: 'The Monsoon Capsule', launchAt: new Date(Date.now() + 3 * 24 * 3600 * 1000 + 4 * 3600 * 1000).toISOString(), imageKey: 'banner-fresh-drop',
});
