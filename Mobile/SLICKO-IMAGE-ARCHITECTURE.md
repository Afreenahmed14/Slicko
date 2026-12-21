# SLICKO hybrid image architecture — mobile

## Decision

The mobile app uses a hybrid image pipeline without changing screen layouts:

1. **Bundled local assets** remain the source for the SLICKO logo, app icons, splash artwork, decorative vector art, and temporary demo/fallback photos.
2. **Backend `imageUrl`** is the primary source for product, seller, campaign, category, and Explore photography. In production, this should be a Cloudinary `secure_url` (HTTPS).
3. `imageKey` remains optional and points to `src/data/images.ts`. It is the fallback when a remote URL is absent or fails.
4. If both remote and local images are unavailable, the existing branded fallback is retained.

## Mobile code changes in this update

- `src/components/home/ArtImage.tsx`: now tries `imageUrl`, falls back to the registered `imageKey` if the remote image fails, then displays the existing branded placeholder. It resets its failure/fade state when a recycled card receives a new image.
- `src/components/common/SafeImage.tsx`: resets failure/fade state when a search result URL changes. It retains its existing neutral fallback and visual dimensions.
- No layout, spacing, card dimensions, navigation, animation, color, or dependency changes were made.
- Existing `src/data/images.ts` and the six dummy fashion photos remain unchanged.

## Backend response contract

Every API resource that displays a photo should return the same field names already used by the app:

```json
{
  "id": "product_123",
  "name": "Relaxed Fit Shirt",
  "price": 1299,
  "currency": "INR",
  "imageUrl": "https://res.cloudinary.com/<cloud-name>/image/upload/v123/products/product_123.webp",
  "imageKey": "prod-casual-jacket"
}
```

- `imageUrl`: optional nullable URL; use the Cloudinary `secure_url` returned after upload.
- `imageKey`: optional local registry key, mainly for demo data and graceful fallback.
- The API may return `imageUrl` without `imageKey`; the UI will show its branded placeholder if that remote image fails.
- Do not return a local filesystem path such as `/uploads/photo.jpg` unless it is publicly served as a valid absolute URL.

## Cloudinary security rules

- Upload product photos from a trusted backend flow (seller upload endpoint or short-lived signed upload parameters).
- Keep `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` on the backend only. Never put the API secret in `EXPO_PUBLIC_*` variables or the mobile bundle.
- Store the returned `secure_url` (and optionally `public_id`) in MongoDB. The mobile app only consumes the URL; it does not need Cloudinary credentials or a Cloudinary SDK.
- Use HTTPS URLs in production. Prefer resized/optimized WebP/AVIF delivery transformations at the CDN layer while preserving the original asset.

## Current project boundary

The ZIP supplied for this implementation contains the Expo mobile application only. It does not contain the SLICKO website frontend or backend source. Therefore, this update implements and documents the mobile-side contract; it does not claim to change the website, API controllers, MongoDB schemas, or seller upload flow.

## Verify

From the mobile project root:

```bash
npm install
npm run typecheck
npx expo start -c
```

Then test these cases on Home, Explore, and Search:

1. A valid remote `imageUrl` is displayed.
2. A missing `imageUrl` uses a valid `imageKey`.
3. A broken remote URL falls back to the local `imageKey` without changing card size.
4. A broken/missing remote and local image shows the existing branded placeholder.
5. Scroll through product lists and confirm recycled cards show the correct next product image.
