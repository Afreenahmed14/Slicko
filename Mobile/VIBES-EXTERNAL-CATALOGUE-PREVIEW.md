# SLICKO Vibes — temporary external product catalogue (frontend only)

## Current development flow

- Pixabay Video API supplies the fashion videos and thumbnails.
- The existing `getDemoFashionProducts()` adapter fetches product records from DummyJSON (`https://dummyjson.com/products?limit=0`).
- `src/services/explore.ts` deterministically associates available clothing, footwear, bag and accessory records with each Pixabay reel.
- The existing Vibes reel CTA and Combo Shopping page render those product records.
- Product details can be previewed through the existing DummyJSON product-details adapter.

## Important limitations

DummyJSON is a public demo catalogue, not a real fashion retailer or SLICKO seller inventory. The products are style-inspired suggestions and are **not verified as the exact clothes shown in a Pixabay video**. Prices/currency are supplied by DummyJSON (USD in the current adapter). These temporary products are preview-only: the Combo page and Product Details page intentionally do not allow adding them to the SLICKO cart.

No backend has been added or changed. No mock products are hardcoded into the Vibes feed; the temporary product records are fetched from the external API. If the external API is unavailable, reels continue to load and show an honest unavailable-products state.

## Switching to the SLICKO catalogue later

`getReels()` already gives the configured SLICKO backend priority. When `EXPO_PUBLIC_API_BASE_URL` is set and `GET /explore/reels` returns the documented `Reel[]` contract with real SLICKO `products[]` IDs, that response becomes the source of truth and the temporary Pixabay/DummyJSON branch is bypassed. Keep the product IDs aligned with the real SLICKO catalogue so the existing product-details and cart integrations work.

See `VIBES-API-CONTRACT.md` for the expected response shape.
