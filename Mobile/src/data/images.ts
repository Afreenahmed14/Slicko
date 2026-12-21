import type { ImageSourcePropType } from 'react-native';

/**
 * Central local image registry for the SLICKO demo.
 * These are temporary, locally bundled demo photos. Replace individual files
 * with licensed final product photography later; component APIs stay unchanged.
 * Backend items can bypass this registry by supplying `imageUrl`.
 */
export const IMG: Record<string, ImageSourcePropType | undefined> = {
  // Home hero campaigns
  'hero-new-arrivals': require('../assets/fashion/hero-new-arrivals.jpg'),
  'hero-luxe': require('../assets/fashion/hero-luxe.jpg'),
  'hero-winter': require('../assets/fashion/hero-winter.jpg'),

  // Home category tiles — each category has its own bundled image and fallback.
  'cat-women': require('../assets/fashion/section-category-women.jpg'),
  'cat-men': require('../assets/fashion/section-category-men.jpg'),
  'cat-kids': require('../assets/fashion/section-category-kids.jpg'),
  'cat-watches': require('../assets/fashion/section-category-watches.jpg'),
  'cat-footwear': require('../assets/fashion/section-category-footwear.jpg'),
  'cat-bags': require('../assets/fashion/section-category-bags.jpg'),
  'cat-beauty': require('../assets/fashion/section-category-beauty.jpg'),

  // Home banners
  'banner-exclusive': require('../assets/fashion/dummy-women-fashion.jpg'),
  'banner-offer': require('../assets/fashion/dummy-footwear.jpg'),
  'banner-newsletter': require('../assets/fashion/dummy-handbag.jpg'),
  'banner-fresh-drop': require('../assets/fashion/dummy-ethnicwear.jpg'),

  // Home occasions — separate photos for everyday, party, work and vacation.
  'occ-everyday': require('../assets/fashion/section-occasion-everyday.jpg'),
  'occ-party': require('../assets/fashion/section-occasion-party.jpg'),
  'occ-work': require('../assets/fashion/section-occasion-workwear.jpg'),
  'occ-vacation': require('../assets/fashion/section-occasion-vacation.jpg'),

  // Explore style looks and editorial imagery used by The Style Journal.
  'x-look-campus': require('../assets/fashion/section-occasion-everyday.jpg'),
  'x-look-brunch': require('../assets/fashion/section-journal-resort.jpg'),
  'x-look-night': require('../assets/fashion/dummy-ethnicwear.jpg'),
  'x-reel-1': require('../assets/fashion/section-occasion-workwear.jpg'),
  'x-reel-2': require('../assets/fashion/dummy-men-fashion.jpg'),
  'x-reel-3': require('../assets/fashion/dummy-women-fashion.jpg'),
  'x-reel-4': require('../assets/fashion/dummy-ethnicwear.jpg'),
  'x-occ-party': require('../assets/fashion/section-journal-evening.jpg'),
  'x-occ-wedding': require('../assets/fashion/dummy-ethnicwear.jpg'),
  'x-occ-office': require('../assets/fashion/section-journal-tailoring.jpg'),
  'x-occ-college': require('../assets/fashion/dummy-women-fashion.jpg'),
  'x-occ-vacation': require('../assets/fashion/section-occasion-vacation.jpg'),
  'x-aes-street': require('../assets/fashion/section-journal-monochrome.jpg'),
  'x-aes-oldmoney': require('../assets/fashion/section-occasion-workwear.jpg'),
  'x-aes-minimal': require('../assets/fashion/dummy-women-fashion.jpg'),
  'x-aes-y2k': require('../assets/fashion/dummy-women-fashion.jpg'),
  'x-aes-korean': require('../assets/fashion/dummy-women-fashion.jpg'),
  'x-cel-1': require('../assets/fashion/dummy-ethnicwear.jpg'),
  'x-cel-2': require('../assets/fashion/dummy-men-fashion.jpg'),
  'x-cel-3': require('../assets/fashion/dummy-women-fashion.jpg'),
  'x-bud-1': require('../assets/fashion/section-occasion-everyday.jpg'),
  'x-bud-2': require('../assets/fashion/dummy-ethnicwear.jpg'),
  'x-bud-3': require('../assets/fashion/dummy-women-fashion.jpg'),
  'x-bud-4': require('../assets/fashion/dummy-footwear.jpg'),

  // Home product cards
  'prod-floral-dress': require('../assets/fashion/dummy-women-fashion.jpg'),
  'prod-casual-jacket': require('../assets/fashion/dummy-men-fashion.jpg'),
  'prod-knit-sweater': require('../assets/fashion/dummy-men-fashion.jpg'),
  'prod-oversized-hoodie': require('../assets/fashion/dummy-men-fashion.jpg'),
};
