/** Finalised home section order (spec §5). `stage` = implementation stage. */
export const HOME_SECTIONS = [
  { id: 'categories', title: 'Shop by Category', stage: 2 },
  { id: 'hero', title: 'Hero Campaign Banner', stage: 2 },
  { id: 'trending', title: 'Trending Products', stage: 2 },
  { id: 'new-arrivals', title: 'New Arrivals', stage: 2 },
  { id: 'exclusive', title: 'Exclusive Collections', stage: 2 },
  { id: 'occasions', title: 'Shop by Occasion', stage: 3 },
  { id: 'recommendations', title: 'Personalized Recommendations', stage: 3 },
  { id: 'best-sellers', title: 'Best Sellers', stage: 3 },
  { id: 'reviews', title: 'Customer Reviews', stage: 3 },
  { id: 'offers', title: 'Offers & Exclusive Deals', stage: 3 },
  { id: 'brands', title: 'Shop by Brands', stage: 3 },
  { id: 'inspiration', title: 'The Style Journal', stage: 4 },
  { id: 'fresh-drops', title: 'Fresh Drops', stage: 4 },
  { id: 'mix-match', title: 'Complete Your Look', stage: 4 },
  { id: 'recently-viewed', title: 'Continue Browsing', stage: 4 },
  { id: 'rewards', title: 'Membership & Rewards', stage: 5 },
  { id: 'stay-connected', title: 'Stay Connected', stage: 5 },
  { id: 'newsletter', title: 'The SLICKO Edit', stage: 5 },
] as const;

export type HomeSection = (typeof HOME_SECTIONS)[number];
