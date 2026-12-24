# SLICKO — Free demo product image integration

## Selected API

- Provider: DummyJSON Products API
- Endpoint: `https://dummyjson.com/products?limit=0`
- Cost: free public demo API
- API key: not required
- Docs: https://dummyjson.com/docs/products

## What changed

- Added `src/services/demoProducts.ts` to fetch and cache fashion catalogue data.
- In Expo development builds, Home Trending, Best Sellers, Recommendations and Complete Your Look use DummyJSON when `EXPO_PUBLIC_API_BASE_URL` is not configured.
- Explore → Complete the Fit uses the same cached catalogue.
- Search uses the same data, local filtering and pagination.
- Product images use the API thumbnail first, then the first API image, then the existing bundled local image key if the remote image fails.
- Search cards now use the same hybrid image renderer as the rest of the app.
- Watches and Beauty category tiles now have local images rather than intentionally blank placeholders.
- When the SLICKO backend URL is configured, the existing backend endpoints remain the source of truth. This integration does not override backend data. Demo data is not enabled in production builds.
- If the public API is unavailable, the existing bundled mock catalogue is used so the UI still has images.

## Important limitations

DummyJSON is placeholder/demo data. It does not create real SLICKO inventory, seller records, stock, checkout data or persistent product changes. Prices are shown in USD because the source prices are USD; no guessed currency conversion is applied.

For production, seller-uploaded images must be stored through SLICKO's backend (for example, Cloudinary) and returned as absolute HTTPS `imageUrl` values. Do not use DummyJSON images as actual seller product photos or represent the demo products as purchasable SLICKO inventory.

## Run and verify

1. From the mobile project root, run `npm install`.
2. In a development build, leave `EXPO_PUBLIC_API_BASE_URL` unset to preview the public demo catalogue. Production builds must use the SLICKO backend.
3. Run `npm run typecheck`.
4. Run `npx expo start -c`.
5. Check Home product rails, Explore → Complete the Fit, and Search.
6. Turn off network access and refresh: bundled local demo photos should still appear for the local mock fallback.
7. When the SLICKO backend is ready, set `EXPO_PUBLIC_API_BASE_URL` and confirm its product responses include valid absolute HTTPS `imageUrl` values.

## Files changed

- `src/services/demoProducts.ts` (new)
- `src/services/home.ts`
- `src/services/explore.ts`
- `src/services/search.ts`
- `src/types/home.ts`
- `src/types/product.ts`
- `src/data/images.ts`
- `app/search.tsx`
