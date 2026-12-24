# SLICKO section image update

## Scope
Updated the mobile Home screen image assets for:
- Shop by Category
- Shop by Occasion
- The Style Journal

## Implementation
- Added 15 dedicated, locally bundled 640x640 JPEG assets under `src/assets/fashion/section-*.jpg`.
- Updated the existing `IMG` registry keys so current components keep their existing props, dimensions, layout, and navigation.
- Added fallback `imageKey` mapping in `src/services/home.ts` for categories, occasions, and journal posts returned by the backend without an image key.
- Existing remote `imageUrl` remains the primary image. `ArtImage` falls back to the local `imageKey` if the remote URL fails.
- No new package or image API key is required for these three sections. Their images work offline after bundling.

## Validation
- Checked every `require(...)` path in `src/data/images.ts`; no missing local asset references.
- Checked the generated section images are valid 640x640 JPEG files.
- Full TypeScript/Expo build was not run because dependencies (`node_modules`) are not installed in this extracted workspace.

## Note
These are curated demo/editorial assets for UI development. Before production, replace them with licensed SLICKO brand/product photography or seller-uploaded assets.
