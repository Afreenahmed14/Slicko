# SLICKO Cart Integration – Stage 2

## What changed

### Backend
- Cart responses now include the mobile app's `Cart` contract: seller groups, item fields, saved-for-later items, item count, and backend-calculated price breakdown.
- Cart items are populated from the customer catalogue (`CustomerProduct`) and grouped by their seller.
- Stock and active-product checks run before add/update/move-to-cart operations.
- Added persistent `savedItems` storage to the cart document.
- Added authenticated endpoints:
  - `POST /api/v1/cart/items/:productId/save-for-later`
  - `POST /api/v1/cart/saved/:productId/move-to-cart`
- Existing get/add/update/remove/clear endpoints remain in place.

### Mobile
- Cart service now unwraps the backend's `{ data: { cart } }` resource shape before passing it to the existing cart store/UI.
- Update/remove/save/move requests use the backend's `productId` path parameter.
- Existing UI and development-only mock behavior are preserved. A real API failure does not fall back to mock data.

## Cart API contract

All routes require a signed-in customer token.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/v1/cart` | Load current cart |
| POST | `/api/v1/cart/items` | Add product `{ productId, quantity? }` |
| PATCH | `/api/v1/cart/items/:productId` | Update quantity `{ quantity }` |
| DELETE | `/api/v1/cart/items/:productId` | Remove product |
| DELETE | `/api/v1/cart` | Clear active cart |
| POST | `/api/v1/cart/items/:productId/save-for-later` | Move active item to saved items |
| POST | `/api/v1/cart/saved/:productId/move-to-cart` | Move saved item back to cart |

## Pricing note

The cart currently calculates item subtotal, MRP, product discount and payable total from the live product records. Delivery charges are intentionally `0` here because delivery fees must be calculated by the delivery/checkout rules, not guessed in the cart. Coupon discount remains `0` until the coupon module is integrated. Checkout must recalculate and validate totals before order creation.

## Validation performed

- `node --check` passed for every backend JavaScript source file in this package.
- Mobile TypeScript typecheck and Jest integration tests were not run: the ZIP does not include installed `node_modules`, and this environment did not install the app dependencies.
- A live MongoDB/API test is still required with the project's configured database and a real customer/product record.

## Important follow-up

The current cart identity is one line per product, matching the existing backend data model. If the app allows multiple sizes/colours of the same product simultaneously, the cart schema and mutation routes should be extended to use a distinct cart-line ID plus variant attributes before enabling those selectors in production.
