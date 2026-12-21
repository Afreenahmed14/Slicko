import type { Product } from './home';
import type { ColourVariant, ProductDetails } from './productDetails';

/** One product of a reel's outfit, enriched with live variant/stock data from the existing product API. */
export type ComboLine = {
  product: Product;
  /** Full details (sizes, colours, stock, MRP). null when they could not be loaded. */
  details: ProductDetails | null;
  /** True when details failed to load while a backend IS configured → the line cannot be purchased safely. */
  detailsFailed: boolean;
};

export type LineChoice = { size: string | null; colourId: string | null };

export type LineView = {
  id: string;
  line: ComboLine;
  colour: ColourVariant | null;
  /** Effective selling price for the current colour choice. */
  price: number;
  mrp?: number;
  unavailable: boolean;
  unavailableReason?: string;
};

export type TryOnItem = { productId: string; size?: string; color?: string };
export type TryOnJobStatus = 'queued' | 'processing' | 'succeeded' | 'failed';
export type TryOnJob = { jobId: string; status: TryOnJobStatus; resultUrl?: string | null; error?: string | null };
