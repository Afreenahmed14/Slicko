# SLICKO customer completion report (backend)

## Completed (code written)
- Auth: forgot/reset password (one-time, 30 minute token), change password, stricter rate limit.
- Home/Explore: banners, recommendations, brand list.
- Cart/checkout: delivery fee and total, checkout summary, typed or saved address, `Idempotency-Key` header, online orders refused while the gateway is unconfigured.
- Payments: Razorpay order, signature + amount verification, webhook.
- Orders: order summary invoice (not a GST tax invoice).
- Tracking: shipment records separate from order status, signed QR, delivery-role scanning, duplicate protection, signed courier webhook, reverse tracking.
- Returns: eligibility, detail, per-item quantity limits, transactional creation.
- Notifications: order, payment, shipment, return and refund updates.
- Profile: only validated fields are saved.

## Incomplete / not done
- **All frontend work** (screens, responsive layout, light/dark, navigation, animations): source not provided.
- Product variants: not in the product model; adding them needs seller-side changes.
- Banners have an API but no records and no management screen; insert them in the database.
- Scanners: any active `delivery` account can scan any shipment. Per-courier assignment needs an assignment workflow outside customer scope.
- COD orders stay `paymentStatus: pending` after delivery (no cash collection confirmation exists).
- Unpaid online orders hold stock until the customer cancels; no automatic expiry.
- Paid orders cannot be self-cancelled; refunds are recorded manually through the existing admin endpoint, no gateway refund call.
- Delivery of a return shipment does not mark the return received; the existing admin step still does that.

## APIs added (prefix `/api/v1`)
| Method and path | Access |
|---|---|
| POST `/auth/forgot-password`, `/auth/reset-password` | public |
| POST `/users/me/password` | signed in |
| GET `/banners`, `/products/brands` | public |
| GET `/products/recommended` | customer |
| GET `/orders/checkout/summary`, `/orders/:id/invoice` | customer |
| POST `/payments/orders/:id/razorpay`, `/payments/orders/:id/verify` | customer |
| GET `/tracking/orders/:id`, `/tracking/returns/:id` | customer |
| POST `/tracking/scan` `{qr,eventId,status,location,note}` | delivery |
| GET `/returns/my/:id`, `/returns/orders/:id/eligibility` | customer |
| GET `/notifications`; PATCH `/notifications/read-all`, `/notifications/:id/read` | customer |
| POST `/webhooks/razorpay`, `/webhooks/courier` | signature |

## APIs changed
- POST `/orders`: accepts `address` + `saveAddress` instead of `addressId`; `online` returns 503 without Razorpay keys.
- GET `/cart`: adds `deliveryFee`, `total`.

## Test results
- `npm test`: **23 passed, 8 skipped**. Passing tests cover authentication guards, scan role and QR forgery, checkpoint rules, webhook signatures and unconfigured services (no database).
- The 8 skipped tests are the end-to-end journey in `tests/customer.flow.test.js`. **They have never run**: no MongoDB was available. So registration, cart, COD, cancellation, tracking persistence, returns, notifications and refresh/logout are untested.
- Password email, Razorpay, a real courier and Cloudinary: not tested.
- Frontend build and light/dark checks: not run.

Run the journey suite against a **disposable** replica set (it drops the database; the name must contain `test`). PowerShell:

    $env:MONGODB_TEST_URI="mongodb+srv://USER:PASS@CLUSTER/slicko_test"; npm test

## External dependencies
| Feature | Needs |
|---|---|
| Password recovery | `SMTP_URL`, `MAIL_FROM`, `PASSWORD_RESET_URL` (a frontend reset page) |
| Online payment | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, frontend Razorpay Checkout, automatic capture |
| Courier updates | A logistics provider, an adapter for its payload, `COURIER_WEBHOOK_SECRET` |
| QR | A delivery account and scanner app; optionally `QR_SIGNING_SECRET` (changing it, or the JWT secret when unset, invalidates printed codes) |
| Transactions | MongoDB replica set (Atlas works) |

Courier webhook signature: `x-slicko-signature = HMAC_SHA256(secret, x-slicko-timestamp + "." + rawBody)`, timestamp in Unix seconds.

## Files
- modified: `.env.example`
- added: `CUSTOMER_AUDIT.md`
- added: `CUSTOMER_COMPLETION_REPORT.md`
- modified: `package-lock.json`
- modified: `package.json`
- modified: `src/app.js`
- modified: `src/config/env.js`
- modified: `src/modules/auth/auth.controller.js`
- modified: `src/modules/auth/auth.routes.js`
- modified: `src/modules/auth/auth.validation.js`
- added: `src/modules/customers/banners/banner.model.js`
- added: `src/modules/customers/banners/banner.routes.js`
- modified: `src/modules/customers/cart/cart.controller.js`
- modified: `src/modules/customers/orders/order.controller.js`
- modified: `src/modules/customers/orders/order.model.js`
- modified: `src/modules/customers/orders/order.routes.js`
- modified: `src/modules/customers/orders/order.validation.js`
- added: `src/modules/customers/payments/markPaid.js`
- added: `src/modules/customers/payments/payment.routes.js`
- added: `src/modules/customers/payments/razorpay.js`
- modified: `src/modules/customers/products/product.controller.js`
- modified: `src/modules/customers/products/product.routes.js`
- modified: `src/modules/customers/returns/return.controller.js`
- modified: `src/modules/customers/returns/return.model.js`
- modified: `src/modules/customers/returns/return.routes.js`
- modified: `src/modules/customers/returns/return.validation.js`
- added: `src/modules/customers/tracking/shipment.model.js`
- added: `src/modules/customers/tracking/tracking.routes.js`
- added: `src/modules/customers/tracking/tracking.rules.js`
- added: `src/modules/customers/tracking/tracking.service.js`
- added: `src/modules/customers/webhooks.routes.js`
- added: `src/modules/notifications/notification.model.js`
- added: `src/modules/notifications/notification.routes.js`
- added: `src/modules/notifications/notify.js`
- modified: `src/modules/users/user.controller.js`
- modified: `src/modules/users/user.model.js`
- modified: `src/modules/users/user.routes.js`
- modified: `src/modules/users/user.validation.js`
- added: `src/utils/crypto.js`
- added: `src/utils/mailer.js`
- added: `tests/customer.flow.test.js`
- added: `tests/security.test.js`
- added: `tests/setup.js`
