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
  {
    id: 'r1', title: 'The modern office uniform', views: 1_240_000, durationSec: 38, category: 'Workwear', imageKey: 'x-reel-1',
    products: [
      { ...P('rp1', 'Tailored Beige Blazer', 4999, 'prod-casual-jacket'), slot: 'clothing', category: 'blazers' },
      { ...P('rp2', 'Soft White Blouse', 1599, 'prod-knit-sweater'), slot: 'clothing', category: 'shirts' },
      { ...P('rp3', 'Matching Tailored Trousers', 2499, 'prod-casual-jacket'), slot: 'clothing', category: 'trousers' },
      { ...P('rp4', 'Pointed Court Heels', 2899, 'cat-footwear'), slot: 'footwear', category: 'heels' },
      { ...P('rp5', 'Structured Work Tote', 2799, 'cat-bags'), slot: 'bags', category: 'work-bags' },
    ],
  },
  {
    id: 'r2', title: 'The modern everyday uniform', views: 842_000, durationSec: 24, category: 'Everyday', imageKey: 'x-reel-2',
    products: [
      { ...P('rp6', 'Deep Green Overshirt', 2999, 'prod-casual-jacket'), slot: 'clothing', category: 'shirts' },
      { ...P('rp7', 'Essential White Crew-Neck Tee', 999, 'prod-knit-sweater'), slot: 'clothing', category: 't-shirts' },
      { ...P('rp8', 'Relaxed Beige Cargo Trousers', 2199, 'prod-casual-jacket'), slot: 'clothing', category: 'trousers' },
      { ...P('rp9', 'Minimal White Sneakers', 3299, 'cat-footwear'), slot: 'footwear', category: 'sneakers' },
      { ...P('rp10', 'Classic Steel Watch', 2499, 'cat-watches'), slot: 'accessories', category: 'watches' },
    ],
  },
  {
    id: 'r3', title: 'Weekend street-style, head to toe', views: 531_000, durationSec: 52, category: 'Streetwear', imageKey: 'x-reel-3',
    products: [
      { ...P('rp11', 'Pink Overshirt', 1799, 'prod-oversized-hoodie'), slot: 'clothing', category: 'shirts' },
      { ...P('rp12', 'Ribbed White Top', 799, 'prod-knit-sweater'), slot: 'clothing', category: 'tops' },
      { ...P('rp13', 'Wide-Leg Denim', 1999, 'prod-casual-jacket'), slot: 'clothing', category: 'jeans' },
      { ...P('rp14', 'Everyday Platform Sneakers', 2799, 'cat-footwear'), slot: 'footwear', category: 'sneakers' },
      { ...P('rp15', 'Mini Shoulder Bag', 1599, 'cat-bags'), slot: 'bags', category: 'bags' },
    ],
  },
  {
    id: 'r4', title: 'Festive dressing, beautifully paired', views: 2_100_000, durationSec: 31, category: 'Festive', imageKey: 'x-reel-4',
    products: [
      { ...P('rp16', 'Embroidered Festive Kurta', 1799, 'prod-floral-dress'), slot: 'clothing', category: 'ethnic-wear' },
      { ...P('rp17', 'Coordinated Straight Pants', 999, 'prod-floral-dress'), slot: 'clothing', category: 'ethnic-bottoms' },
      { ...P('rp18', 'Lightweight Dupatta', 499, 'prod-floral-dress'), slot: 'clothing', category: 'dupattas' },
      { ...P('rp19', 'Embellished Jutti Flats', 899, 'cat-footwear'), slot: 'footwear', category: 'ethnic-footwear' },
      { ...P('rp20', 'Festive Drop Earrings', 699, 'cat-beauty'), slot: 'accessories', category: 'jewellery' },
    ],
  },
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
  { id: 'bt1', question: 'Which weekend outfit wins?', a: T('bt1a', 'Denim & Tee', 'Casual classic', 'x-reel-3'), b: T('bt1b', 'Co-ord Set', 'Effortless polish', 'x-reel-2') },
  { id: 'bt2', question: 'Date-night pick?', a: T('bt2a', 'Little Black Dress', 'After-dark icon', 'x-reel-1'), b: T('bt2b', 'Tailored Suit', 'Sharp statement', 'x-aes-oldmoney') },
  { id: 'bt3', question: 'Best airport look?', a: T('bt3a', 'Joggers & Hoodie', 'Airport comfort', 'x-aes-street'), b: T('bt3b', 'Linen Set', 'Easy elegance', 'x-look-brunch') },
];
