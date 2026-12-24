/**
 * Product Details services. Backend first (paths in config/endpoints.ts).
 * With no backend configured, a DEV build falls back to the public DummyJSON demo catalogue
 * (real photos, ratings, stock and reviews). It has no colour/size variants, seller, delivery
 * or media beyond photos, so those sections simply do not appear — nothing is invented.
 * Release builds never fall back: an unreachable API surfaces an error.
 */
import { ENDPOINTS, buildPath } from '../config/endpoints';
import { mockBestSellers, mockLookCatalog, mockRecommendations, mockTrending } from '../data/devMock';
import type { Product } from '../types/home';
import type { DeliveryEstimate, ProductDetails, ProductReview, ReviewFilter, ReviewSort, ReviewsPage } from '../types/productDetails';
import { ApiError, isApiConfigured } from './apiClient';
import { commerceRequest } from './commerce/http';
import { getDemoFashionProducts } from './demoProducts';

const devFallback = () => !isApiConfigured() && __DEV__;
const DUMMY_PREFIX = 'dummyjson-';

type DummyReview = { rating: number; comment: string; date: string; reviewerName: string };
type DummyDetail = {
  id: number; title: string; description?: string; category?: string; price: number; discountPercentage?: number;
  rating?: number; stock?: number; tags?: string[]; brand?: string; sku?: string; weight?: number;
  dimensions?: { width: number; height: number; depth: number };
  warrantyInformation?: string; shippingInformation?: string; availabilityStatus?: string; returnPolicy?: string;
  reviews?: DummyReview[]; images?: string[]; thumbnail?: string; minimumOrderQuantity?: number;
};
const dummyCache = new Map<string, Promise<DummyDetail>>();
const loadDummy = (numericId: string): Promise<DummyDetail> => {
  let p = dummyCache.get(numericId);
  if (!p) {
    p = fetch(`https://dummyjson.com/products/${encodeURIComponent(numericId)}`, { headers: { Accept: 'application/json' } }).then((r) => {
      if (!r.ok) throw new ApiError('HTTP', r.status === 404 ? 'This product is no longer available' : `Request failed (${r.status})`, r.status);
      return r.json() as Promise<DummyDetail>;
    });
    p.catch(() => dummyCache.delete(numericId));
    dummyCache.set(numericId, p);
  }
  return p;
};

const pretty = (s: string) => s.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function mapDummy(d: DummyDetail): ProductDetails {
  const pct = d.discountPercentage && d.discountPercentage > 0.5 ? Math.round(d.discountPercentage) : undefined;
  const selling = pct ? Math.round(d.price * (1 - d.discountPercentage! / 100) * 100) / 100 : d.price;
  const specs: { label: string; value: string }[] = [];
  if (d.brand) specs.push({ label: 'Brand', value: d.brand });
  if (d.sku) specs.push({ label: 'SKU', value: d.sku });
  if (d.weight) specs.push({ label: 'Weight', value: `${d.weight} g` });
  if (d.dimensions) specs.push({ label: 'Dimensions (W×H×D)', value: `${d.dimensions.width} × ${d.dimensions.height} × ${d.dimensions.depth} cm` });
  const status = (d.availabilityStatus ?? '').toLowerCase();
  const stock = typeof d.stock === 'number' ? d.stock : undefined;
  return {
    id: DUMMY_PREFIX + d.id,
    name: d.title,
    brand: d.brand,
    category: d.category ? pretty(d.category) : undefined,
    breadcrumb: d.category ? ['Home', pretty(d.category)] : undefined,
    currency: 'USD',
    price: selling,
    mrp: pct ? d.price : undefined,
    discountPercent: pct,
    rating: d.rating,
    reviewCount: d.reviews?.length,
    images: [...(d.images ?? []), ...(d.thumbnail && !(d.images ?? []).includes(d.thumbnail) ? [d.thumbnail] : [])],
    stock,
    availability: status.includes('out') || stock === 0 ? 'out_of_stock' : status.includes('low') ? 'low_stock' : 'in_stock',
    description: d.description,
    specifications: specs,
    returnPolicy: d.returnPolicy,
    shippingInfo: d.shippingInformation,
    warranty: d.warrantyInformation,
  };
}

const devCatalogues = (): Product[] => [...mockTrending, ...mockBestSellers, ...mockRecommendations, ...mockLookCatalog];

function mapSummary(p: Product): ProductDetails {
  return {
    id: p.id, name: p.name, currency: p.currency, price: p.price, rating: p.rating,
    images: p.imageUrl ? [p.imageUrl] : [], category: p.category,
    badges: p.badge === 'Bestseller' ? ['Bestseller'] : p.badge === 'Trending' ? ['Trending'] : p.badge === 'New In' ? ['New Arrival'] : undefined,
  };
}

function mapBackendProduct(raw: any): ProductDetails {
  const images = Array.isArray(raw?.images) ? raw.images.map((image: any) => image?.url).filter((url: unknown): url is string => typeof url === 'string' && !!url) : [];
  const categoryName = typeof raw?.category === 'string' ? raw.category : raw?.category?.name;
  const categorySlug = typeof raw?.category === 'object' ? raw?.category?.slug : undefined;
  const price = Number(raw?.price ?? 0);
  const mrp = raw?.compareAtPrice != null ? Number(raw.compareAtPrice) : undefined;
  const stock = Number.isFinite(Number(raw?.stock)) ? Number(raw.stock) : undefined;
  const sellerName = [raw?.seller?.firstName, raw?.seller?.lastName].filter(Boolean).join(' ').trim();
  return {
    id: String(raw?._id ?? raw?.id ?? ''),
    name: String(raw?.name ?? ''),
    brand: raw?.brand || undefined,
    category: categoryName || undefined,
    breadcrumb: categoryName ? ['Home', categoryName] : undefined,
    currency: raw?.currency || 'INR',
    price,
    mrp: mrp && mrp > price ? mrp : undefined,
    discountPercent: mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : undefined,
    images,
    stock,
    availability: stock === undefined ? 'unavailable' : stock <= 0 ? 'out_of_stock' : stock <= 5 ? 'low_stock' : 'in_stock',
    description: raw?.description || undefined,
    seller: raw?.seller ? { id: String(raw.seller._id ?? raw.seller.id ?? ''), name: sellerName || 'Seller' } : undefined,
    specifications: [
      ...(raw?.sku ? [{ label: 'SKU', value: String(raw.sku) }] : []),
      ...(categorySlug ? [{ label: 'Category', value: String(categorySlug) }] : []),
    ],
  };
}

export async function getProductDetails(id: string): Promise<ProductDetails> {
  if (isApiConfigured()) {
    const response = await commerceRequest<{ product?: any }>(buildPath(ENDPOINTS.products.details, { productId: id }));
    if (!response?.product) throw new ApiError('HTTP', 'Product details were missing from the server response', 502);
    return mapBackendProduct(response.product);
  }
  if (!__DEV__) throw new ApiError('NOT_CONFIGURED', 'API not configured');
  if (id.startsWith(DUMMY_PREFIX)) return mapDummy(await loadDummy(id.slice(DUMMY_PREFIX.length)));
  const found = devCatalogues().find((p) => p.id === id);
  if (!found) throw new ApiError('HTTP', 'This product is no longer available', 404);
  return mapSummary(found);
}

/** Pincode serviceability + ETA + charges. Backend only: the demo catalogue has no delivery data. */
export function checkDelivery(productId: string, pincode: string, signal?: AbortSignal): Promise<DeliveryEstimate> {
  if (!isApiConfigured()) return Promise.reject(new ApiError('NOT_CONFIGURED', 'Delivery information needs the backend'));
  return commerceRequest<DeliveryEstimate>(buildPath(ENDPOINTS.products.delivery, { productId }), { params: { pincode }, signal });
}

const byDate = (a: ProductReview, b: ProductReview) => (b.date ?? '').localeCompare(a.date ?? '');
function localReviews(all: ProductReview[], sort: ReviewSort, filter: ReviewFilter): ReviewsPage {
  const dist: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  all.forEach((r) => (dist[Math.min(5, Math.max(1, Math.round(r.rating))) - 1] += 1));
  let items = all.filter((r) =>
    filter === 'all' ? true : filter === 'photos' ? !!r.images?.length : filter === 'verified' ? !!r.verifiedPurchase : Math.round(r.rating) === filter);
  items = [...items].sort((a, b) =>
    sort === 'highest' ? b.rating - a.rating : sort === 'lowest' ? a.rating - b.rating : sort === 'helpful' ? (b.helpfulCount ?? 0) - (a.helpfulCount ?? 0) : byDate(a, b));
  const avg = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : undefined;
  return { total: all.length, average: avg, distribution: dist, items };
}

export async function getReviews(productId: string, sort: ReviewSort, filter: ReviewFilter): Promise<ReviewsPage> {
  if (isApiConfigured()) {
    return commerceRequest<ReviewsPage>(buildPath(ENDPOINTS.products.reviews, { productId }), { params: { sort, filter: String(filter) } });
  }
  if (__DEV__ && productId.startsWith(DUMMY_PREFIX)) {
    const d = await loadDummy(productId.slice(DUMMY_PREFIX.length));
    const all: ProductReview[] = (d.reviews ?? []).map((r, i) => ({ id: `${productId}-r${i}`, author: r.reviewerName, rating: r.rating, text: r.comment, date: r.date }));
    return localReviews(all, sort, filter);
  }
  if (__DEV__) return { total: 0, items: [] }; // dev mock products have no reviews — never fabricate any
  throw new ApiError('NOT_CONFIGURED', 'API not configured');
}

/** POST /reviews/:id/helpful → updated count. */
export const voteReviewHelpful = (reviewId: string, helpful: boolean) =>
  commerceRequest<{ helpfulCount: number }>(buildPath(ENDPOINTS.products.reviewHelpful, { reviewId }), { method: helpful ? 'POST' : 'DELETE' });

const FIT_SLOTS = (c: string) => (c.includes('shoe') ? 'shoes' : c.includes('bag') ? 'bags' : c.includes('watch') ? 'watches' : /sunglasses|jewel/.test(c) ? 'acc' : 'clothing');

export async function getCompleteTheLook(productId: string, category?: string): Promise<Product[]> {
  if (isApiConfigured()) return commerceRequest<Product[]>(buildPath(ENDPOINTS.products.completeTheLook, { productId }));
  if (!__DEV__) throw new ApiError('NOT_CONFIGURED', 'API not configured');
  const mine = FIT_SLOTS((category ?? '').toLowerCase().replace(/ /g, '-'));
  const all = await getDemoFashionProducts().catch(() => mockLookCatalog);
  const out: Product[] = [];
  const seen = new Set<string>();
  for (const p of all) {
    const slot = FIT_SLOTS(p.category ?? '');
    if (p.id === productId || slot === mine || seen.has(slot)) continue;
    seen.add(slot);
    out.push(p);
  }
  return out.slice(0, 6);
}

export async function getSimilarProducts(productId: string, category?: string): Promise<Product[]> {
  if (isApiConfigured()) return commerceRequest<Product[]>(buildPath(ENDPOINTS.products.similar, { productId }));
  if (!__DEV__) throw new ApiError('NOT_CONFIGURED', 'API not configured');
  const all = await getDemoFashionProducts().catch(() => mockRecommendations);
  const slug = (category ?? '').toLowerCase().replace(/ /g, '-');
  // Related means the same kind of item first (e.g. other kurtas), then the same group (other clothing). Never unrelated pieces.
  const same = all.filter((p) => p.id !== productId && p.category === slug);
  const group = all.find((p) => p.category === slug)?.slot;
  const kin = group ? all.filter((p) => p.id !== productId && p.category !== slug && p.slot === group) : [];
  return [...same, ...kin].slice(0, 12);
}
