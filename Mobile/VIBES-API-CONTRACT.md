# SLICKO Vibes — Backend API Contract

All paths are relative to `EXPO_PUBLIC_API_BASE_URL` and can be overridden per-path with
`EXPO_PUBLIC_ENDPOINT_<KEY>` (see `src/config/endpoints.ts`). Authenticated calls send
`Authorization: Bearer <token>`. Success bodies may be raw or wrapped as `{ "success": true, "data": … }`.
Errors: `{ "error": { "code": "STRING", "message": "Human readable" } }`.

The app **never fabricates** any of this data. If an endpoint is missing, the related UI is hidden or
shown as "not connected" — no placeholders.

## 1. Fashion reels — `GET /explore/reels` (existing)
Returns `Reel[]`. Vibes reads these OPTIONAL fields in addition to the existing ones:

```jsonc
{
  "id": "r1", "title": "The modern office uniform", "views": 1240000, "durationSec": 38,
  "imageUrl": "https://…/poster.jpg",         // poster (shown while video loads / when no video)
  "videoUrl": "https://…/reel.mp4",           // 9:16 MP4/HLS
  "caption": "Sharp tailoring, soft palette.",
  "audio": { "title": "Original audio", "artist": "Studio Aria" },
  "creator": { "id": "cr1", "name": "Studio Aria", "handle": "@studio.aria", "avatarUrl": "https://…", "following": false },
  "engagement": { "likes": 18200, "comments": 312, "shares": 90, "liked": false },
  "outfit": { "name": "Boardroom Beige", "description": "Tailored blazer, soft blouse and structured tote." },
  "products": [ /* §2 */ ]
}
```

## 2. Reel outfit combination (`products` on each reel)
Every reel must carry its **complete outfit**. Each entry is a normal `Product`:
`{ id, name, price, currency, imageUrl, slot: "clothing|footwear|bags|accessories", category, rating }`.
`id` MUST be the real catalogue product id (it is used for cart + product details).

## 3. Combo products — enrichment (existing endpoint, no new contract)
For each outfit product the app calls the existing `GET /products/:productId` (`ProductDetails`) to get
`colours[].sizes[].stock`, `price`, `mrp`, `discountPercent`, `rating`, `availability`. Missing details
⇒ the piece is shown as unavailable (when a backend is configured).
*Recommended optimisation:* embed `ProductDetails` per product in the reel response (`products[].details`)
or add `GET /explore/reels/:reelId/combo` returning `{ reel, items: ProductDetails[] }` to avoid N calls.

## 4. Recommended reels — `GET /explore/reels/:reelId/recommended`
Returns `Reel[]` (same shape as §1, each with its own `products`). Related styles only: similar outfits,
matching footwear, alternate colourways, related trends. Empty array ⇒ the section is hidden.

## 5. Engagement
- `POST /explore/reels/:reelId/like` / `DELETE …` → `{ "liked": true, "likes": 18201 }`
- `POST /creators/:creatorId/follow` / `DELETE …` → `{ "following": true }`
- Comments: **not yet wired in the app** (button shows "not available"). Proposed: `GET/POST /explore/reels/:reelId/comments`.

## 6. Combo cart operations
The app reuses the existing cart: for every selected piece it calls `POST /cart/items`
`{ productId, quantity: 1, size?, color? }` → full `Cart` (same endpoint, same hook `cartActions.add`).
Pieces are added sequentially; a failure on one does not block others; retries skip pieces already added.
*Optional (recommended) atomic endpoint:* `POST /cart/items/batch` `{ items: [{productId, quantity, size?, color?}] }`
→ `{ cart: Cart, results: [{productId, ok, error?}] }`. Not required for the app to work today.

## 7. AI virtual try-on — `POST {EXPO_PUBLIC_ENDPOINT_TRYON_OUTFIT}` (feature flag)
Feature is enabled only when `EXPO_PUBLIC_ENDPOINT_TRYON_OUTFIT` **and** `EXPO_PUBLIC_API_BASE_URL` are set;
uploads are refused unless the base URL is HTTPS (or localhost in dev).

`multipart/form-data`:
| field | value |
|---|---|
| `photo` | customer's actual photo (JPEG/PNG, quality 0.8) |
| `consent` | `"true"` — required; reject otherwise |
| `reelId` | reel id |
| `items` | JSON `[{ "productId": "…", "size": "M", "color": "Beige" }]` — the SELECTED pieces (use their real garment images) |
| `excludedProductIds` | JSON `["…"]` — deselected pieces (must NOT be rendered) |

Response (`202` or `200`): `{ "jobId": "tj_123", "status": "queued" }`

The model must preserve the customer's face and body proportions, apply the actual garments
(colour, pattern, fit), and never substitute a random model.

### Job status — `GET /tryon/outfits/:jobId`
`{ "jobId": "tj_123", "status": "queued|processing|succeeded|failed", "resultUrl": "https://…", "error": "reason" }`
The app polls every 2.5 s for up to 2 minutes.

### Privacy — `DELETE /tryon/outfits/:jobId/photo`
Called as soon as a result exists. Delete the uploaded source photo immediately (and any derived
face/body data). Retain generated results only as long as needed (suggest ≤ 24 h) and serve them from
an expiring, unguessable HTTPS URL. Never use photos for model training without separate opt-in.
