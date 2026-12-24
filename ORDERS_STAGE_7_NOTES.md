# SLICKO Integration – Stage 7: Orders & Tracking

## Included
- Mobile order creation and detail services now unwrap the backend `{ order }` envelope and normalize the saved backend order into the app's order display contract.
- My Orders now loads the authenticated backend `/orders` endpoint with pagination and maps actual order items/status/amount/date into the existing list UI.
- Removed hardcoded sample customer orders. If the backend is not configured, My Orders reports the connection requirement rather than displaying fake purchases.
- Added mobile cancellation service using `POST /orders/:orderId/cancel` with a required reason.
- Corrected order status refresh to use the real tracking endpoint `GET /tracking/orders/:orderId`, then retain the backend order's actual payment status.
- Added tracking response types for multi-seller parcels and shipment event timelines.
- The backend already had customer-owned order detail, cancellation, seller/admin status progression, and shipment tracking endpoints; this stage connects the mobile services to those existing APIs without inventing new backend routes.
- Order cancellation remains governed by backend rules: only eligible unpaid orders can be cancelled; stock is restored transactionally.

## Endpoints used
- `GET /api/v1/orders?page=1&limit=20`
- `GET /api/v1/orders/:orderId`
- `POST /api/v1/orders/:orderId/cancel` body `{ "reason": "..." }`
- `GET /api/v1/tracking/orders/:orderId`

## Boundaries
- No courier provider integration or fabricated live location/ETA is added. Tracking displays recorded shipment events from the backend.
- Existing shipment updates remain controlled by authorized delivery accounts and signed courier webhook flow.
- No Razorpay/payment gateway changes.
- The existing My Orders UI list still navigates to the first product when tapped; a dedicated order-detail screen/navigation route is a separate UI task. The service layer for order details and tracking is connected.

## Validation
- Source inspection confirms mobile paths match backend mounted routes.
- Full TypeScript check and live API/MongoDB tests were not run because dependencies are not installed in this packaging environment.
