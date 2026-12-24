import { mockBestSellers, mockLookCatalog, mockRecommendations, mockTrending } from '../data/devMock';
import type { Paginated, ProductSummary, SearchSort } from '../types/product';
import type { Product } from '../types/home';
import { isApiConfigured } from './apiClient';
import { commerceRequest } from './commerce/http';
import { getDemoFashionProducts } from './demoProducts';

export type SearchParams = { q: string; category?: string | null; collection?: string | null; sort?: SearchSort; page?: number; signal?: AbortSignal };

/** GET /products/search — backend contract: `Paginated<ProductSummary>`. */
export async function searchProducts({ q, category, collection, sort = 'relevance', page = 1, signal }: SearchParams): Promise<Paginated<ProductSummary>> {
  if (!isApiConfigured() && __DEV__) {
    // Public demo catalogue: no key required. It is intentionally used only
    // when the real SLICKO backend URL has not been configured.
    let all: Product[];
    try {
      all = await getDemoFashionProducts();
    } catch {
      // Keep search usable offline with bundled demo images.
      all = [...mockTrending, ...mockBestSellers, ...mockRecommendations, ...mockLookCatalog];
    }
    if (signal?.aborted) throw new Error('Search cancelled');
    const term = q.trim().toLowerCase();
    const categoryTerm = category?.toLowerCase();
    const categoryMatches = (slug: string) => {
      if (!categoryTerm || !slug) return true;
      if (categoryTerm === 'women') return slug.startsWith('womens-') || slug === 'tops';
      if (categoryTerm === 'men') return slug.startsWith('mens-');
      if (categoryTerm === 'bags') return slug.includes('bag');
      if (categoryTerm === 'footwear') return slug.includes('shoe');
      if (categoryTerm === 'watches') return slug.includes('watches');
      if (categoryTerm === 'beauty') return slug === 'beauty' || slug === 'skin-care';
      if (categoryTerm === 'kids') return false; // the demo catalogue has no kids products
      return true;
    };
    const filtered = all.filter((p) => (!term || p.name.toLowerCase().includes(term)) && categoryMatches(p.category ?? ''));
    if (sort === 'price_asc') filtered.sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') filtered.sort((a, b) => b.price - a.price);
    const start = (page - 1) * 20;
    const items: ProductSummary[] = filtered.slice(start, start + 20).map((p) => ({
      id: p.id, name: p.name, price: p.price, currency: p.currency,
      imageUrl: p.imageUrl ?? null, imageKey: p.imageKey,
    }));
    return { items, page, pageSize: 20, hasMore: start + 20 < filtered.length };
  }
  return commerceRequest<Paginated<ProductSummary>>('/products/search', { params: { q, category, collection, sort, page, pageSize: 20 }, signal });
}
