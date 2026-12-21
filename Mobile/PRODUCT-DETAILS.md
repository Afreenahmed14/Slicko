# SLICKO Product Details

Route: `app/product/[id].tsx` → `src/screens/ProductDetailsScreen.tsx` (root stack, so the floating tab bar is hidden).
Components: `src/components/productDetails/*`. Services: `src/services/productDetails.ts`.

## Backend contract (paths overridable via `EXPO_PUBLIC_ENDPOINT_*`, see `src/config/endpoints.ts`)
| Purpose | Request | Response |
|---|---|---|
| Details + variants + media + seller | `GET /products/:productId` | `ProductDetails` (`src/types/productDetails.ts`) |
| Delivery / pincode | `GET /products/:productId/delivery?pincode=` | `DeliveryEstimate` |
| Reviews | `GET /products/:productId/reviews?sort=&filter=` | `ReviewsPage` |
| Helpful vote | `POST` / `DELETE /reviews/:reviewId/helpful` | `{ helpfulCount }` |
| Complete the look | `GET /products/:productId/complete-the-look` | `Product[]` |
| Similar | `GET /products/:productId/similar` | `Product[]` |
| Cart add (existing) | `POST /cart/items` `{ productId, quantity, size, color }` | full `Cart` |
| Virtual try-on (optional) | `POST $EXPO_PUBLIC_ENDPOINT_TRYON_CREATE` multipart (`photo`, `productId`, `colourId`, `garmentImageUrl`) | `{ resultUrl }` |

No backend exists in this repo, so none was added. Sections whose data is absent are hidden, never faked.
Dev fallback (no `EXPO_PUBLIC_API_BASE_URL`, `__DEV__` only): public DummyJSON catalogue (photos, price, stock, reviews).

## Cart badge
`useCartCount()` → backend `cart.itemCount` (else sum of quantities) → `CartBadge` (1…99, `99+`). Shown on the tab bar Cart item
(Home, Explore, Cart, …) and the Product Details header. `store/cartUi.ts` only delays the tick-up until the folded product lands.

## Add-to-Bag animation
Layered folding illusion (four quadrants fold left-over-right then top-over-bottom, paper reverse side, crease to a diamond,
Bézier flight into the header bag). It is NOT a true 3D fold. One Reanimated shared value drives it on the UI thread.
