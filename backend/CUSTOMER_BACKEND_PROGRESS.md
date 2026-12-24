# SLICKO Customer Backend Progress

Scope: customer backend only. Vendor/Admin dashboards are not part of this work.

## Changes in this update

### Vendor-wise shipment foundation
- Orders now create one forward shipment per distinct vendor represented in the order.
- Shipment records now store the vendor ID.
- Customer tracking endpoint returns `shipments[]` for multi-vendor orders.
- The existing `shipment` response field is retained when exactly one shipment exists for compatibility with older clients.
- Customer return tracking now creates a return shipment per vendor represented in the returned items.
- An order is marked delivered only after every forward shipment for that order is delivered.
- Customer cancellation marks all still-created forward shipments cancelled.

### Migration
Existing databases may have the old unique shipment index `{ order, type, returnRequest }`. That index prevents multiple vendor shipments. A migration script is included:
`npm run migrate:vendor-shipments`

Run it against a backup and the intended database before deploying the updated application. It:
- Drops the old compound unique index if present.
- Assigns a vendor to legacy single-vendor shipments.
- Splits empty multi-vendor legacy shipments into vendor-level shipments.
- Preserves multi-vendor historical shipments that already have scan events, because their old event history cannot be reliably assigned to individual vendors.
- Creates the new unique index `{ order, type, returnRequest, vendor }`.

## Validation performed
- `node --check` passed for all JavaScript files under `src` and `tests`.
- Automated Jest tests were not run: `npm ci --ignore-scripts --no-audit --no-fund` timed out before dependencies were installed.
- MongoDB replica-set integration tests were not run in this environment.

## Remaining customer-backend work
1. Shipment scanner-to-shipment assignment and authorized scanner/device validation. Current delivery-role authorization alone does not establish that a courier is assigned to a specific parcel.
2. Online unpaid-order expiry and stock restoration.
3. Razorpay refund API integration and verified refund webhooks.
4. COD collection confirmation.
5. Return reverse-shipment events must advance return lifecycle and trigger refund only after verified receipt/inspection.
6. Multi-vendor return quantity and return eligibility concurrency tests.
7. Full integration tests against a disposable MongoDB replica set.
8. Verify courier-provider payload/signature adapter against the chosen real provider.

## Important API response change
`GET /api/v1/tracking/orders/:orderId` now returns:
- `data.shipments`: array of vendor shipments.
- `data.shipment`: same shipment object only when exactly one shipment exists; otherwise `null`.

Customer frontend should use `shipments[]` and render a tracking card/timeline per parcel.
