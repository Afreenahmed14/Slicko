export type ProductSummary = {
  id: string;
  name: string;
  price: number;
  currency: string;
  imageUrl: string | null;
  imageKey?: string;
  collectionLabel?: string;
};

export type Paginated<T> = { items: T[]; page: number; pageSize: number; hasMore: boolean };

export type SearchSort = 'relevance' | 'price_asc' | 'price_desc' | 'newest';
