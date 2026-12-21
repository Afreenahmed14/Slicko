# SLICKO image audit (mobile app only; no website or backend in the ZIP)

## Architecture
`ArtImage` (remote `imageUrl` → bundled `imageKey` → branded placeholder), registry in `src/data/images.ts`, backend via `apiClient`, demo catalogue via `demoProducts.ts`.

## APIs
- DummyJSON: kept for demo products (no key). Dev builds only.
- Unsplash: not added. Keys must stay confidential (needs a backend proxy), 50 req/hour in demo mode, attribution and hotlinking required.
- Pexels: not added. Needs a key, 200 req/hour and 20,000/month, requires a Pexels link. Same proxy need.
No new environment variables. `EXPO_PUBLIC_API_BASE_URL` (existing) points at your backend. Never put image API keys or Cloudinary secrets in `EXPO_PUBLIC_*`.

## Locations
| Screen / section | Source | Status |
|---|---|---|
| Home hero | bundled | Seen in web test build (one slide) |
| Home categories | bundled / API | Seen; valid and broken remote tested here |
| Home trending | DummyJSON or bundled | Bundled fallback seen; live URLs NOT tested |
| Explore Style of the Day, Trending Looks | bundled | Seen |
| Occasions, banners, journal, newsletter, Fresh Drops, Stay Connected | bundled / API | Code reviewed only; banner cropping needs a visual check |
| Best sellers, recommendations, Complete Your Look, search, recently viewed | DummyJSON / bundled | Code reviewed only |
| Explore tiles, creators, Complete the Fit, reels, moodboard | bundled / API | Code reviewed; fit slot mapping tested with mocked data |
| Battles | none | Placeholder only (no photos exist) |
| Brands, reviews | backend only | Empty without backend; logo fallback not visually tested |
| Wishlist, cart, product detail | - | Screens are stubs, no images to show |
| Seller upload, admin | - | Not in this project |

## Test cases
Valid remote, broken remote: passed (web, category row). Missing URL / offline bundled photos: passed (web). API failure and retry: passed (mocked fetch). Light/dark: Home and Explore top viewport. Not tested: slow network, empty category, recycled cards, iOS/Android devices, live DummyJSON.

## Gaps
- Not covered by a dedicated photo: Ethnic, Western, Sneakers, Handbags/Backpacks split, Jewellery, Accessories, Sportswear, Winter, Home & Lifestyle categories; Wedding/Date Night/College etc. on Home occasions. These categories are not in the app's current list.
- Several Explore tiles still reuse the same women/men/ethnic photos.
- Fallback product photos are generic for the category, not the actual product.
- Release builds without a backend show "not configured" for catalogue sections.
- Check licensing of bundled photos; the pink footwear photo appears to show a Nike-style swoosh.

## Checks
`tsc --noEmit` passes. Web export succeeds. Screenshot builds forced demo data on in a temporary copy only.
