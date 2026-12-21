import type { Product } from './home';

type Img = { imageUrl?: string | null; imageKey?: string };

export type Look = Img & { id: string; title: string; subtitle: string; cta: string };
export type ReelCreator = Img & { id: string; name: string; handle?: string; avatarUrl?: string | null; following?: boolean };
export type ReelAudio = { title: string; artist?: string };
export type ReelEngagement = { likes?: number; comments?: number; shares?: number; liked?: boolean };
/** Optional outfit copy supplied by the backend for the Combo Shopping Page. */
export type ReelOutfit = { name?: string; description?: string };
export type Reel = Img & {
  id: string;
  title: string;
  views: number;
  durationSec?: number;
  /** Optional editorial category supplied by the API or local demo content. */
  category?: 'Streetwear' | 'Festive' | 'Everyday' | 'Workwear' | 'Trending';
  /** HTTPS MP4 or HLS URL supplied by the SLICKO backend (never a provider API key). */
  videoUrl?: string | null;
  products: Product[];
  /** Vibes additions — all optional; the UI only shows what the backend supplies. */
  creator?: ReelCreator | null;
  caption?: string;
  audio?: ReelAudio | null;
  engagement?: ReelEngagement;
  outfit?: ReelOutfit | null;
};
export type Tile = Img & { id: string; name: string; tagline?: string };
export type Creator = Img & { id: string; name: string; handle: string; looks: number };
export type Battle = { id: string; question: string; a: Tile; b: Tile };
export type FitSlot = 'shoes' | 'bags' | 'watches' | 'sunglasses' | 'jewellery' | 'accessories';
export type FitProduct = Product & { fitSlot: FitSlot };
