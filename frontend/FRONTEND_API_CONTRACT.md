# SLICKO frontend → backend: contract to confirm

Base URL: `VITE_API_BASE_URL` (default `http://localhost:5000/api/v1`). Auth: `Authorization: Bearer <accessToken>`; refresh via the `slicko_refresh` cookie (`credentials: 'include'`).
Please reply to each item with "OK" or the correct shape. Everything marked **GUESS** is not defined in the API catalog PDF.

## 1. Setup
- CORS: allow the frontend origin (e.g. `http://localhost:5173`) with `Access-Control-Allow-Credentials: true`.
- CORS: allow request headers `Authorization`, `Content-Type`, `Idempotency-Key`.
- Login/register/refresh must return the token as `accessToken` (or `token`), either top-level or under `data`.
- Responses may be wrapped in `{ data: ... }` or not; both are handled.
- Error bodies: `{ message }` or `{ errors: [{ message }] }`.

## 2. Requests the frontend sends (POST)
| Route | Body sent | Status |
|---|---|---|
| POST /auth/register | `{ firstName, lastName?, email, password }` (phone omitted; lastName omitted if blank) | per PDF |
| POST /auth/login | `{ email, password }` | per PDF |
| POST /auth/forgot-password | `{ email }` | per PDF |
| POST /auth/reset-password | `{ token (64 hex), password }` | per PDF. Reset e-mail link must open `<frontend>/login?token=<token>` |
| POST /auth/refresh, /auth/logout, /auth/logout-all | none | per PDF |
| POST /users/me/addresses | `{ name, phone, altPhone, pincode, state, city, house, area, landmark, type, isDefault }` | **GUESS** field names |
| POST /users/me/password | `{ currentPassword, newPassword }` | **GUESS** field names |
| POST /cart/items | `{ productId, quantity }` | per PDF. Is `quantity` added to the existing line, or does it replace it? |
| POST /wishlist/items | `{ productId }` | per PDF |
| POST /orders | `{ addressId, paymentMethod: "cod" \| "online", saveAddress: false }` + `Idempotency-Key` header | **GUESS** the `"online"` value (could be `"razorpay"`) |
| POST /orders/:id/cancel | `{ reason }` | **GUESS** body |
| POST /payments/orders/:id/razorpay | `{}` | response must contain `keyId, gatewayOrderId, amount, currency` |
| POST /payments/orders/:id/verify | `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` | per PDF |
| POST /returns/orders/:id | `{ reason, customerNote?, items: [{ orderItemId, quantity }] }` | **GUESS** (PDF marks it illustrative) |

## 3. Responses the frontend reads
- POST /users/me/addresses → the created address with `_id` (top-level, or under `address`).
- POST /orders → the order with `_id`, and ideally `orderNumber`, `status`, `paymentMethod`, `paymentStatus`, `totalAmount`, `items[]` (each with `_id`, `quantity`, and the product `name`, `price`, `images`), `shippingAddress`, `createdAt`.
- GET /orders → `{ orders: [...] }` or an array of the same shape. Return `items[]._id` so returns can reference `orderItemId`.
- Order `status` values mapped to UI stages: pending/placed/confirmed → Confirmed; processing/packed → Packed; shipped/in_transit/out_for_delivery → Shipped; delivered → Delivered; anything containing "cancel" → Cancelled; containing "return" → Return requested.
- GET /cart → `{ items: [{ product: {...} or id, quantity, price }] }`.
- GET /wishlist → `{ items: [...] }` or `{ products: [...] }`.
- GET /orders/checkout/summary → any of `subtotal`, `discount`, `shipping|shippingFee|deliveryFee`, `total|grandTotal|totalAmount|payable`.
- GET /products → `{ products: [...], pagination: { hasNextPage } }`; product `category` as a string or `{ name }`.

## 4. Known gaps (frontend behaviour)
- Cart has no size/variant, so one line per product (size is remembered only in the browser).
- No coupon routes, so the coupon box and Express delivery are hidden when connected.
- Profile edit and avatar are still local (`PATCH /users/me` not wired).
