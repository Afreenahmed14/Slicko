import type { Icon } from 'phosphor-react-native';

/** Every visual item carries `imageUrl` (backend) and/or `imageKey` (local registry in data/images.ts). */
type Img = { imageUrl?: string | null; imageKey?: string };

export type Category = Img & { id: string; name: string };
export type HeroSlide = Img & { id: string; title: string; subtitle: string; cta: string; collection: string };
export type ProductBadge = 'Trending' | 'Bestseller' | 'New In' | 'Hot Pick';
export type Product = Img & {
  id: string;
  name: string;
  price: number;
  currency: string;
  badge?: ProductBadge;
  slot?: 'clothing' | 'footwear' | 'bags' | 'accessories';
  /** Original category slug when sourced from an external/demo catalogue. */
  category?: string;
  rating?: number;
};
export type Occasion = Img & { id: string; name: string };
export type Banner = Img & { id: string; title: string; subtitle: string; cta: string; collection: string };
export type Brand = { id: string; name: string; logoUrl: string };
export type InspirationPost = Img & { id: string; title: string; aspect: number; category: string };
export type FreshDrop = Img & { id: string; title: string; launchAt: string };
export type Review = Img & { id: string; customerName: string; text: string; productId: string; productName: string };
export type Rewards = {
  points: number;
  nextRewardAt: number;
  rewards: { id: string; title: string; cost: number }[];
  vouchers: { id: string; title: string; expiresAt: string }[];
  history: { id: string; kind: 'earned' | 'redeemed'; points: number; date: string; note: string }[];
  expiring?: { points: number; date: string };
};
export type SectionIcon = Icon;
