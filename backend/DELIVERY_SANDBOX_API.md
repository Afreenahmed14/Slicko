# SLICKO Delivery Sandbox API

This module provides an internal, free-to-test delivery workflow. It does not book a real courier or incur shipping charges.

## Roles
- `admin`: creates/suspends delivery accounts and assigns packed forward shipments.
- `delivery`: sees only assigned shipments and can scan their QR checkpoints.
- `seller`: existing seller workflow; scans a shipment as `packed`.
- `customer`: existing customer order and tracking workflow.

Delivery partners are created by an authenticated admin. Public registration always creates a customer and must not be used to create delivery accounts.

## Admin endpoints
All require `Authorization: Bearer <adminAccessToken>`.

### Create delivery partner
`POST /api/v1/admin/delivery/partners`

```json
{
  "firstName": "Test",
  "lastName": "Rider",
  "email": "rider1@example.com",
  "phone": "9876543210",
  "password": "TestRider@123"
}
```

The new partner can sign in through the existing `POST /api/v1/auth/login` endpoint. Login returns an access token with role `delivery`.

### List delivery partners
`GET /api/v1/admin/delivery/partners`

### Activate or suspend a partner
`PATCH /api/v1/admin/delivery/partners/:partnerId/status`

```json
{ "isActive": false }
```

Suspension increments `tokenVersion` and clears refresh sessions, invalidating existing access tokens.

### List packed shipments awaiting assignment
`GET /api/v1/admin/delivery/shipments/unassigned`

### Assign a packed shipment
`POST /api/v1/admin/delivery/shipments/:shipmentId/assign`

```json
{ "deliveryPartnerId": "24-character-user-id" }
```

Only active delivery users can be assigned. Only `forward` shipments in `packed` status can be assigned. A shipment assigned to another partner must first be unassigned.

### Unassign a shipment
`DELETE /api/v1/admin/delivery/shipments/:shipmentId/assignment`

Allowed before courier pickup. Once pickup or later movement is recorded, the shipment cannot be unassigned through this endpoint.

## Delivery partner endpoints
All require `Authorization: Bearer <deliveryAccessToken>`.

### Delivery dashboard
`GET /api/v1/delivery/dashboard`

Returns the partner's assigned forward shipments, status summary, order delivery address, and signed QR payload.

### Scan a checkpoint
`POST /api/v1/tracking/scan`

```json
{
  "qr": "SLICKO.<tracking-number>.<signature>",
  "eventId": "pickup-test-0001",
  "status": "picked_up",
  "location": "SLICKO test dispatch desk",
  "note": "Parcel collected by delivery partner"
}
```

Allowed statuses are `picked_up`, `in_transit`, `out_for_delivery`, `delivery_failed`, and `delivered`. The authenticated delivery partner must be assigned to that exact forward shipment. The existing tracking transition rules, QR signature validation, event idempotency and order status synchronization remain in force.

## Suggested free sandbox test sequence
1. Admin creates a delivery partner.
2. Partner logs in through `/api/v1/auth/login` and saves the delivery access token.
3. Seller packs a parcel using `/api/v1/seller/orders/scan` (already tested).
4. Admin lists unassigned shipments and assigns the shipment to the partner.
5. Partner calls `/api/v1/delivery/dashboard` and confirms the assigned parcel and QR.
6. Partner scans `picked_up`, then `in_transit`, `out_for_delivery`, and `delivered`, using a new `eventId` for each checkpoint.
7. Customer checks `/api/v1/tracking/orders/:orderId` to verify the timeline.

Use test orders and dummy delivery accounts. This is an internal simulation only; no courier booking, real rider dispatch, SMS, GPS live location or external courier integration is included.
