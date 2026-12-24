# SLICKO Seller API (expanded)

All seller endpoints require `Authorization: Bearer <seller access token>` unless noted.
Base URL: `/api/v1`.

## Existing seller account and store
- `POST /seller/auth/register`
- `POST /seller/auth/login`
- `GET /seller/auth/me`
- `GET /seller/auth/store`
- `PATCH /seller/auth/store`

Seller registration remains self-service and creates an active seller profile, matching the current implementation.

## Dashboard
- `GET /seller/dashboard`

Returns product counts, units in stock, low-stock count, order count, gross and delivered sales, shipment counts, low-stock products and recent orders. Sales are gross item totals, not net seller payouts; commission, tax, gateway fees and settlements are not calculated here.

## Products
- `GET /seller/products`
- `GET /seller/products/:productId`
- `POST /seller/products` (multipart form-data; `images`, up to 8)
- `PATCH /seller/products/:productId`
- `DELETE /seller/products/:productId`
- `POST /seller/products/:productId/images`
- `DELETE /seller/products/:productId/images`

All product reads and writes are scoped to the authenticated seller by the existing product controller.

## Seller orders
- `GET /seller/orders?page=1&limit=10&status=confirmed`
- `GET /seller/orders/:orderId`
- `GET /seller/orders/returns`

Order responses expose only line items belonging to the authenticated seller. The order-level shipping address and payment/order status are shared order data. Returns are visible only when they contain one or more of the seller's order items. Sellers cannot access another seller's product lines.

## Seller QR packing scan
- `POST /seller/orders/scan`

JSON body:
```json
{
  "qr": "SLICKO.<tracking-number>.<signature>",
  "eventId": "seller-pack-000001",
  "location": "SLICKO packing desk",
  "note": "Parcel packed and sealed"
}
```

The QR string is the signed shipment QR returned by `GET /tracking/orders/:orderId` to the customer. The backend verifies its signature, requires a forward shipment assigned to the authenticated seller, and records a `packed` event. It does not let a seller mark a parcel picked up or delivered. A delivery-role account continues to record courier checkpoints through `POST /tracking/scan`.

Shipment lifecycle now includes:
`created -> packed -> picked_up -> in_transit -> out_for_delivery -> delivered`
with existing delivery-failed retry transitions retained. A seller scan changes the overall order to `processing` while parcels are being packed. The overall order becomes `shipped` after courier movement and `delivered` only after every vendor parcel is delivered.

## Scanner implementation boundary
This ZIP implements the backend scan API and signed QR validation. The mobile/web camera scanner UI must be implemented in the seller frontend and submit the decoded QR text to `POST /seller/orders/scan`. The backend does not access a device camera or generate a QR image file.

## Not yet implemented in this seller expansion
- Product variants (size/colour variant-level SKU and stock); current product/cart/checkout schema is product-level.
- Commission calculations, seller wallet and settlements/payouts.
- Seller-initiated refund decisions; returns/refunds remain governed by the existing admin/customer return workflow.
- Courier allocation and third-party courier integration.
- Store logo/banner upload and seller notification preferences.

These require additional data models and agreed business rules; they should not be faked as simple CRUD endpoints.
