/**
 * DEVELOPMENT MOCK DATA for Explore — used ONLY when `__DEV__` and no backend is configured.
 * All names are fictional placeholders. No real people, celebrities or endorsements.
 */
import type { Battle, Creator, FitProduct, FitSlot, Look, Reel, Tile } from '../types/explore';
import type { Product } from '../types/home';

const P = (id: string, name: string, price: number, imageKey?: string): Product => ({ id, name, price, currency: 'INR', imageKey });

export const mockLooks: Look[] = [
  { id: 'campus-chic', title: 'Campus Chic Look', subtitle: 'Trendy • Comfy • Everyday', cta: 'Shop This Look', imageKey: 'x-look-campus' },
  { id: 'brunch-edit', title: 'Sunday Brunch Edit', subtitle: 'Easy • Breezy • Pastel', cta: 'Shop This Look', imageKey: 'x-look-brunch' },
  { id: 'after-hours', title: 'After Hours', subtitle: 'Sleek • Bold • Night-ready', cta: 'Shop This Look', imageKey: 'x-look-night' },
];
export const mockReels: Reel[] = [
  { id: 'r1', title: 'Styling one blazer 4 ways', views: 1_240_000, durationSec: 38, imageKey: 'x-reel-1', products: [P('rp1', 'Tailored Blazer', 4999, 'prod-casual-jacket'), P('rp2', 'Wide-Leg Trousers', 2199, 'prod-casual-jacket')] },
  { id: 'r2', title: 'Monsoon-proof outfits', views: 842_000, durationSec: 24, imageKey: 'x-reel-2', products: [P('rp3', 'Trench Coat', 5499, 'prod-casual-jacket'), P('rp4', 'Chunky Sneakers', 3299, 'cat-footwear')] },
  { id: 'r3', title: 'Thrift-store glow up', views: 531_000, durationSec: 52, imageKey: 'x-reel-3', products: [P('rp5', 'Denim Jacket', 3499, 'prod-casual-jacket')] },
  { id: 'r4', title: 'Festive fits under ₹2,000', views: 2_100_000, durationSec: 31, imageKey: 'x-reel-4', products: [P('rp6', 'Embroidered Kurta', 1799, 'prod-floral-dress'), P('rp7', 'Jutti Flats', 899, 'cat-footwear')] },
];
const T = (id: string, name: string, tagline?: string, imageKey?: string): Tile => ({ id, name, tagline, imageKey });
export const mockOccasionEdit: Tile[] = [
  T('party', 'Party', undefined, 'x-occ-party'), T('wedding', 'Wedding', undefined, 'x-occ-wedding'), T('office', 'Office', undefined, 'x-occ-office'),
  T('college', 'College', undefined, 'x-occ-college'), T('vacation', 'Vacation', undefined, 'x-occ-vacation'),
];
export const mockAesthetics: Tile[] = [
  T('streetwear', 'Streetwear', 'Oversized · Layered', 'x-aes-street'), T('old-money', 'Old Money', 'Quiet luxury', 'x-aes-oldmoney'),
  T('minimalist', 'Minimalist', 'Clean lines', 'x-aes-minimal'), T('y2k', 'Y2K', 'Throwback glam', 'x-aes-y2k'), T('korean', 'Korean Fashion', 'Soft · Structured', 'x-aes-korean'),
];
export const mockCelebrity: Tile[] = [
  T('c1', 'Red-Carpet Glam', 'Celebrity-inspired', 'x-cel-1'), T('c2', 'Airport Off-Duty', 'Celebrity-inspired', 'x-cel-2'), T('c3', 'Street-Style Icon', 'Celebrity-inspired', 'x-cel-3'),
];
export const mockCreators: Creator[] = [
  { id: 'cr1', name: 'Studio Aria', handle: '@studio.aria', looks: 24, imageKey: 'x-look-brunch' }, { id: 'cr2', name: 'Kabir & Co', handle: '@kabir.co', looks: 18, imageKey: 'x-aes-oldmoney' },
  { id: 'cr3', name: 'The Thread Edit', handle: '@threadedit', looks: 31, imageKey: 'x-aes-street' }, { id: 'cr4', name: 'Mira Styles', handle: '@mira.styles', looks: 12, imageKey: 'x-look-night' },
];
const F = (slot: FitSlot, id: string, name: string, price: number): FitProduct => ({ ...P(id, name, price, slot === 'shoes' ? 'cat-footwear' : slot === 'bags' ? 'cat-bags' : slot === 'watches' ? 'cat-watches' : undefined), fitSlot: slot });
export const mockFit: FitProduct[] = [
  F('shoes', 'fs1', 'Chunky Sneakers', 3299), F('shoes', 'fs2', 'Leather Loafers', 3899), F('shoes', 'fs3', 'Strappy Heels', 2799),
  F('bags', 'fb1', 'Structured Handbag', 4599), F('bags', 'fb2', 'Mini Crossbody', 2399), F('bags', 'fb3', 'Canvas Tote', 1499),
  F('watches', 'fw1', 'Minimal Mesh Watch', 3999), F('watches', 'fw2', 'Classic Strap Watch', 2999),
  F('sunglasses', 'fg1', 'Aviator Sunglasses', 1899), F('sunglasses', 'fg2', 'Cat-Eye Shades', 1599),
  F('jewellery', 'fj1', 'Gold Hoops', 999), F('jewellery', 'fj2', 'Layered Necklace', 1299),
  F('accessories', 'fa1', 'Silk Scarf', 1299), F('accessories', 'fa2', 'Leather Belt', 1099),
];
export const mockBudget: Tile[] = [
  T('b1', 'Tees & Tops', 'From ₹299', 'x-bud-1'), T('b2', 'Kurtis', 'From ₹499', 'x-bud-2'), T('b3', 'Jeans', 'From ₹799', 'x-bud-3'), T('b4', 'Sneakers', 'From ₹899', 'x-bud-4'),
];
export const mockBattles: Battle[] = [
  { id: 'bt1', question: 'Which weekend outfit wins?', a: T('bt1a', 'Denim & Tee'), b: T('bt1b', 'Co-ord Set') },
  { id: 'bt2', question: 'Date-night pick?', a: T('bt2a', 'Little Black Dress'), b: T('bt2b', 'Tailored Suit') },
  { id: 'bt3', question: 'Best airport look?', a: T('bt3a', 'Joggers & Hoodie'), b: T('bt3b', 'Linen Set') },
];
