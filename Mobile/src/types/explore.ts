import type { Product } from './home';

type Img = { imageUrl?: string | null; imageKey?: string };

export type Look = Img & { id: string; title: string; subtitle: string; cta: string };
export type Reel = Img & {
  id: string;
  title: string;
  views: number;
  durationSec?: number;
  /** Only set when the backend provides a playable video. */
  videoUrl?: string | null;
  products: Product[];
};
export type Tile = Img & { id: string; name: string; tagline?: string };
export type Creator = Img & { id: string; name: string; handle: string; looks: number };
export type Battle = { id: string; question: string; a: Tile; b: Tile };
export type FitSlot = 'shoes' | 'bags' | 'watches' | 'sunglasses' | 'jewellery' | 'accessories';
export type FitProduct = Product & { fitSlot: FitSlot };
