# SLICKO Integration – Stage 6: Checkout & Order Creation

## Included
- Corrected mobile checkout endpoint paths to match the backend's mounted routes:
  - POST `/api/v1/orders/checkout/summary`
  - POST `/api/v1/orders/checkout/validate`
- Added authenticated, customer-only checkout summary and validation routes.
- Checkout summary verifies that the selected address belongs to the signed-in customer.
- Checkout summary returns the mobile app's `CheckoutSummary` structure, with server-loaded cart products, seller groups, stock availability, and server-calculated totals.
- Checkout validation checks address ownership, empty cart, product availability, and current stock.
- Order creation continues to recalculate prices on the server, atomically decrement stock, clear the cart only after successful creation, and support the `Idempotency-Key` header.
- Persisted delivery instructions on the order.
- Stored each order item's MRP snapshot for accurate future order display/invoice calculations.

## API contract
All endpoints require customer authentication:
- `POST /api/v1/orders/checkout/summary` body: `{ "addressId": "<saved-address-id>", "deliveryInstructions"?: { "presets": [], "custom"?: "..." } }`
- `POST /api/v1/orders/checkout/validate` same body; returns `{ valid, issues }`.
- `POST /api/v1/orders` continues to accept `addressId`, `paymentMethod`, and optional `deliveryInstructions`. Send `Idempotency-Key` header.

## Important boundaries
- No Razorpay/payment gateway integration was added.
- The existing backend COD/online behavior was not redesigned in this stage. Online payment remains subject to the existing backend gateway configuration and is not considered complete by this package.
- Delivery fee still uses the existing `FLAT_DELIVERY_FEE` configuration. Pincode serviceability, courier ETA, coupon application, and per-seller shipping calculations are not implemented here.
- No live MongoDB or end-to-end mobile runtime test was possible in this packaging pass.

## Validation performed
- `node --check` passed for all four changed backend JavaScript files.
- TypeScript/Jest and live database integration tests remain to be run in the project's installed environment.
