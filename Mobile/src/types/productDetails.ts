import type { Product } from './home';

/**
 * Product Details contract. The backend (GET /products/:productId) should return this shape,
 * optionally inside the usual `{ success, data }` envelope. Anything absent is simply not shown:
 * the UI never invents colours, sizes, stock, delivery dates, reviews or media.
 */
export type SizeStock = { size: string; /** units available; 0 = sold out */ stock: number };

export type ColourVariant = {
  id: string;
  name: string;
  /** Swatch colour, e.g. "#1B2A49". */
  hex: string;
  images: string[];
  videoUrl?: string | null;
  /** Ordered frames of a REAL 360° capture. Only a genuine multi-frame spin set belongs here. */
  spinFrames?: string[] | null;
  /** Per-size stock for this colour. Absent for products without sizes. */
  sizes?: SizeStock[];
  /** Units available when the colour has no sizes. */
  stock?: number;
  price?: number;
  mrp?: number;
};

export type SizeChartRow = {
  size: string;
  /** Free-form measurements, e.g. { Chest: '96-101 cm' }. */
  measurements: Record<string, string>;
  /** Machine-readable ranges used by the Smart Size Assistant. */
  heightCm?: [number, number];
  weightKg?: [number, number];
};
export type SizeChart = { unit?: string; columns: string[]; rows: SizeChartRow[] };

export type ProductBadgeLabel = 'Bestseller' | 'Trending' | 'New Arrival';

export type SellerInfo = { id: string; name: string; rating?: number; ratingCount?: number };

export type ProductDetails = {
  id: string;
  name: string;
  brand?: string;
  subtitle?: string;
  category?: string;
  breadcrumb?: string[];
  currency: string;
  price: number;
  mrp?: number;
  discountPercent?: number;
  rating?: number;
  reviewCount?: number;
  badges?: ProductBadgeLabel[];
  /** Product-level images (used when there are no colour variants, or as a fallback). */
  images: string[];
  videoUrl?: string | null;
  spinFrames?: string[] | null;
  colours?: ColourVariant[];
  /** Sizes for products without colour variants. */
  sizes?: SizeStock[];
  sizeChart?: SizeChart | null;
  modelInfo?: string | null;
  /** Total units when the product has neither colours nor sizes. */
  stock?: number;
  availability?: 'in_stock' | 'low_stock' | 'out_of_stock' | 'unavailable';
  description?: string;
  specifications?: { label: string; value: string }[];
  material?: string;
  careInstructions?: string[];
  returnPolicy?: string;
  shippingInfo?: string;
  warranty?: string;
  seller?: SellerInfo | null;
};

export type DeliveryEstimate = {
  serviceable: boolean;
  estimatedDelivery?: string | null;
  charge?: number | null;
  freeDeliveryAbove?: number | null;
  returnWindowDays?: number | null;
  replacementWindowDays?: number | null;
  message?: string | null;
};

export type ProductReview = {
  id: string;
  author: string;
  rating: number;
  title?: string;
  text: string;
  date?: string;
  verifiedPurchase?: boolean;
  fit?: 'small' | 'true' | 'large';
  images?: string[];
  videoUrls?: string[];
  /** Present only when the backend supports voting. */
  helpfulCount?: number;
};

export type ReviewSort = 'recent' | 'helpful' | 'highest' | 'lowest';
export type ReviewFilter = 'all' | 'photos' | 'verified' | 1 | 2 | 3 | 4 | 5;

export type ReviewsPage = {
  average?: number;
  total: number;
  /** Count per star, index 0 = 1★ … index 4 = 5★. */
  distribution?: [number, number, number, number, number];
  items: ProductReview[];
  supportsVoting?: boolean;
};

export type ProductRecommendation = Product;
