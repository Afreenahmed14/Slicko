# SLICKO dummy image integration

This update adds six locally bundled demo photos under `src/assets/fashion/` and registers them in `src/data/images.ts`.

## What is populated
- Home hero campaign cards, category cards, banners, occasion cards and demo product cards.
- Explore looks, reel thumbnails, occasion/aesthetic tiles, creator cards, budget tiles and Complete the Fit product cards.
- Existing `ArtImage` remains the single image renderer, so the current layout, fade-in animation, branded fallback, and backend `imageUrl` precedence are preserved.

## Assets added
- `dummy-women-fashion.jpg`
- `dummy-men-fashion.jpg`
- `dummy-kidswear.jpg`
- `dummy-ethnicwear.jpg`
- `dummy-footwear.jpg`
- `dummy-handbag.jpg`

These are illustrative demo images, not actual products or catalog photography. Some image keys intentionally reuse a matching demo image until dedicated photos are supplied. The watches and beauty category keys retain their existing branded icon fallback rather than showing an unrelated image.

## Run
```bash
npm install
npx expo start -c
```

The existing services are backend-first. The mock content and these local image keys are used in development when `EXPO_PUBLIC_API_BASE_URL` is not configured. If a backend is configured and returns items without `imageKey` or `imageUrl`, those items continue to use the existing branded fallback.

## Replacing with final assets
Replace the JPEG files in `src/assets/fashion/` while keeping the same filenames, or update `src/data/images.ts` with new `require()` paths. No screen component changes are required.


## Image mapping tidy-up
The demo data now assigns the available photos to more relevant content (for example, ethnicwear for festive/dress edits, footwear for shoe products, and the fashion looks for inspiration cards). Since this bundle contains six demo photos, some different products still share a category-appropriate photo. Replace these with real product-specific assets before launch.
