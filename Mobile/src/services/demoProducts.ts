/**
 * Free public demo catalogue used only when the SLICKO backend URL is not set.
 * DummyJSON is placeholder data: it is for UI development, not real inventory.
 * Seller uploads and production catalogue images must come from SLICKO's backend.
 */
import type { Product } from '../types/home';
import type { FitProduct, FitSlot } from '../types/explore';

const API_URL = 'https://dummyjson.com/products?limit=0';
const FASHION_CATEGORIES = new Set([
  'mens-shirts', 'mens-shoes', 'womens-dresses', 'womens-shoes',
  'womens-bags', 'tops', 'sunglasses',
  'mens-watches', 'womens-watches', 'womens-jewellery', 'beauty', 'skin-care',
]);

type DummyProduct = {
  id: number;
  title: string;
  price: number;
  category: string;
  rating?: number;
  thumbnail?: string;
  images?: string[];
};
type DummyResponse = { products?: DummyProduct[] };

let cachedProducts: Product[] | null = null;
let pendingRequest: Promise<Product[]> | null = null;

/** Only return a bundled photo that matches the category; otherwise the branded placeholder is used. */
function localFallbackKey(category: string): string | undefined {
  if (category.includes('bag')) return 'cat-bags';
  if (category.includes('shoe')) return 'cat-footwear';
  if (category.includes('watch')) return 'cat-watches';
  if (category === 'beauty' || category === 'skin-care') return 'cat-beauty';
  if (category === 'mens-shirts') return 'prod-casual-jacket';
  if (category === 'tops' || category === 'womens-dresses') return 'prod-floral-dress';
  return undefined;
}

function mapProduct(item: DummyProduct): Product {
  const category = item.category || '';
  return {
    id: `dummyjson-${item.id}`,
    name: item.title,
    price: item.price,
    currency: 'USD',
    imageUrl: item.thumbnail || item.images?.[0] || null,
    imageKey: localFallbackKey(category),
    slot: category.includes('shoe') ? 'footwear' : category.includes('bag') ? 'bags' : /sunglasses|watches|jewellery|beauty|skin-care/.test(category) ? 'accessories' : 'clothing',
    category,
    rating: item.rating,
  };
}

export async function getDemoFashionProducts(): Promise<Product[]> {
  if (cachedProducts) return cachedProducts;
  if (!pendingRequest) {
    pendingRequest = (async () => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000); // same limit as apiClient
      const response = await fetch(API_URL, { headers: { Accept: 'application/json' }, signal: ctrl.signal }).finally(() => clearTimeout(timer));
      if (!response.ok) throw new Error(`Demo catalogue request failed (${response.status})`);
      const payload = (await response.json()) as DummyResponse;
      const products = (payload.products ?? [])
        .filter((item) => FASHION_CATEGORIES.has(item.category))
        .map(mapProduct);
      if (products.length === 0) throw new Error('The demo catalogue returned no fashion products');
      cachedProducts = products;
      return products;
    })().finally(() => {
      pendingRequest = null;
    });
  }
  return pendingRequest;
}

export async function getDemoFitProducts(): Promise<FitProduct[]> {
  const products = await getDemoFashionProducts();
  return products.flatMap((product) => {
    const c = product.category ?? '';
    const fitSlot: FitSlot | null = c.includes('shoe') ? 'shoes' : c.includes('bag') ? 'bags' : c.includes('watch') ? 'watches'
      : c === 'sunglasses' ? 'sunglasses' : c === 'womens-jewellery' ? 'jewellery' : null;
    return fitSlot ? [{ ...product, fitSlot }] : []; // clothing and beauty are not "fit" add-ons
  });
}
