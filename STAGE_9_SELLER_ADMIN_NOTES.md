# SLICKO Stage 9 – Seller & Admin API Integration

## Mobile API service layer added
- `Mobile/src/services/seller.ts`
  - seller profile and store read/update
  - seller dashboard
  - seller-owned product list/details/create/update/deactivate
  - seller order list/details
  - seller returns
  - seller shipment QR scan/pack event
- `Mobile/src/services/admin.ts`
  - admin dashboard
  - seller application list, approve, reject, suspend and reinstate
  - admin product list/details, block and unblock
- `Mobile/src/config/endpoints.ts`
  - added configurable endpoint constants for all of the above.

## Existing backend routes reused (no duplicate APIs)
- `/api/v1/seller/auth/me`, `/seller/auth/store`, `/seller/dashboard`
- `/api/v1/seller/products`
- `/api/v1/seller/orders`
- `/api/v1/admin/dashboard`
- `/api/v1/admin/sellers`
- `/api/v1/admin/products`

## Separation and access control
- Mobile services call the role-specific backend routes; backend `protect` + `authorize` middleware remains the source of truth.
- Seller endpoints scope product/order data to the authenticated seller.
- Admin endpoints require admin role.
- Admin catalogue product model and customer/seller storefront product model are separate existing backend models. Do not merge their IDs or treat them as interchangeable.
- No seller/admin service falls back to mock data. A missing API URL or server error is surfaced by the shared API client.

## Known backend design limitations retained
- The seller product portal uses `CustomerProduct` records and stock as a product-level integer. The separate admin product module uses `Product` with variant stock and references a `Seller` document. These are existing separate data models; this stage intentionally does not rewrite migrations or silently combine them.
- Seller order APIs provide list/details and shipment scan/pack event, not arbitrary order-status editing. Courier/admin tracking workflow remains authoritative.
- Product image upload is multipart, while the current shared mobile API client serializes JSON. This stage does not add a fake image-upload implementation. Use the existing backend media workflow only after adding a multipart-capable client/UI flow.
- Seller product create endpoint accepts the validated product body; the mobile service currently exposes JSON create/update. Image upload and category selection UI remain separate integration work.
- Admin review moderation, coupon administration and finance settlement screens are not part of existing admin routes.
- No changes to customer UI, checkout, payment gateway or Razorpay.

## Validation
- Run `node --check` on backend route/controller files (unchanged backend routes are reused).
- Install mobile dependencies and run `npm run typecheck`; no dependency tree is included in this package.
- Test with separate customer, approved seller and admin accounts to verify backend role enforcement and ownership filters.
