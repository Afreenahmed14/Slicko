# SLICKO — Cart, Address & Checkout: API Integration Guide

Frontend-only. **No backend was created or changed.** Everything below is the contract the frontend
already calls; the backend team implements it. All paths are placeholders, relative to
`EXPO_PUBLIC_API_BASE_URL`, and are configured in one file: `src/config/endpoints.ts`
(override any one with `EXPO_PUBLIC_ENDPOINT_<KEY>`, e.g. `EXPO_PUBLIC_ENDPOINT_CART_GET=/v2/cart`).

## Conventions
- **Auth:** `Authorization: Bearer <token>` is added automatically when a token exists. Register the token source once at startup:
  `setAuthTokenProvider(() => token)` in `src/services/authToken.ts` (the app has no login yet, so none is sent today).
- **Success envelope:** `{ "success": true, "data": <payload> }` (a raw payload is also accepted).
- **Error envelope (any non-2xx):** `{ "success": false, "error": { "code": "COUPON_INVALID", "message": "Human readable", "fields": { "pincode": "Invalid PIN" } } }`
  `message` is shown to the customer; `fields` maps to form fields; `code` is for logic.
- **Money:** numbers in major units (e.g. `2499`), currency code on the cart (`"INR"`). **Totals are backend-authoritative** —
  every cart mutation must return the full recalculated cart.
- **Cart mutations return the whole `Cart`** (types in `src/types/cart.ts`).
- **Idempotency:** `POST /orders` sends `Idempotency-Key`; repeats must return the same order.
- Client timeout 12 s; offline → no request is sent (`OFFLINE`).

## Endpoints still to be implemented
| Service (file) | Function | Method + placeholder path | Request | Success `data` |
|---|---|---|---|---|
| cart.ts | `getCart` | GET `/cart` | – | `Cart` |
| | `addToCart` | POST `/cart/items` | `{ productId, quantity?, size?, color? }` | `Cart` |
| | `updateCartItem` | PATCH `/cart/items/:itemId` | `{ quantity }` | `Cart` |
| | `removeCartItem` | DELETE `/cart/items/:itemId` | – | `Cart` |
| | `clearCart` | DELETE `/cart` | – | `Cart` (empty) |
| | `saveForLater` | POST `/cart/items/:itemId/save-for-later` | – | `Cart` |
| | `moveToCart` *(extra)* | POST `/cart/saved/:itemId/move-to-cart` | – | `Cart` |
| address.ts | `getAddresses` | GET `/addresses` | – | `Address[]` |
| | `addAddress` | POST `/addresses` | `AddressInput` | `Address` |
| | `updateAddress` | PUT `/addresses/:addressId` | `AddressInput` | `Address` |
| | `deleteAddress` | DELETE `/addresses/:addressId` | – | `{}` / 204 |
| | `setDefaultAddress` | POST `/addresses/:addressId/default` | – | `Address[]` (full list) |
| coupon.ts | `getAvailableCoupons` | GET `/coupons/available` | – | `Coupon[]` (`ineligibleReason` when unusable) |
| | `applyCoupon` | POST `/cart/coupon` | `{ code }` | `{ cart, message? }` |
| | `removeCoupon` | DELETE `/cart/coupon` | – | `{ cart }` |
| checkout.ts | `getCheckoutSummary` | POST `/checkout/summary` | `{ addressId, deliveryInstructions? }` | `CheckoutSummary` (incl. `codEligible`) |
| | `validateCheckout` | POST `/checkout/validate` | `{ addressId, deliveryInstructions? }` | `{ valid, issues[] }` |
| payment.ts | `getPaymentMethods` | GET `/payments/methods?addressId=` | – | `PaymentMethod[]` |
| | `initiatePayment` | POST `/payments/initiate` | `{ orderId, method }` | `PaymentSession` |
| | `verifyPayment` | POST `/payments/verify` | `{ orderId, gatewayResponse }` | `PaymentVerification` |
| orders.ts | `createOrder` | POST `/orders` (+`Idempotency-Key`) | `{ addressId, paymentMethod, couponCode?, deliveryInstructions? }` | `Order` |
| | `getOrderDetails` | GET `/orders/:orderId` | – | `Order` |
| | `getOrderStatus` | GET `/orders/:orderId/status` | – | `{ orderId, status, paymentStatus }` |

Full TypeScript shapes: `src/types/{cart,address,checkout}.ts`. Example error codes the UI already surfaces nicely:
`COUPON_INVALID`, `COUPON_MIN_NOT_MET`, `QTY_LIMIT`, `ITEM_NOT_FOUND`, `OUT_OF_STOCK`, `ADDRESS_NOT_FOUND`, `CART_EMPTY`.

### Behaviour the UI relies on
- `Cart.pricing` should always be present for a non-empty cart. If it is `null` the UI shows a clearly-labelled **"Estimated"** total.
- `SellerGroup.delivery` supplies the delivery estimate, charge and free-delivery progress (`freeDeliveryThreshold`, `amountToFreeDelivery`).
- `CartItem.maxQuantity` and `inStock` drive the quantity selector and block checkout for unavailable items.
- `CheckoutSummary.codEligible` / `PaymentMethod.available` decide whether Cash on Delivery is selectable.
- COD: `POST /orders` with `paymentMethod: "cod"` must return `paymentStatus: "cod_pending"`; the UI then skips initiate/verify.
- Online: UI calls `createOrder → initiatePayment → gateway → verifyPayment`. Only `paymentStatus: "paid"` from **verify** counts as success.
- After a successful order the backend should clear the bag (the app re-fetches `/cart`).

## Header: unread notifications
| Service | Function | Method + placeholder path | Success `data` |
|---|---|---|---|
| notifications.ts | `getUnreadNotificationCount` | GET `/notifications/unread-count` | `{ count: number }` |

The bell shows an indicator only when `count > 0`. With no backend configured the count is 0 (nothing is faked).

## Delivery location (device-side, no backend)
GPS via `expo-location` → platform reverse geocoder → locality + city. The customer's choice (saved address or PIN) is stored on the device
(`slicko.deliveryLocation.v2`) and is kept separate from the GPS reading. Saved addresses come from `GET /addresses` (see above).

## Payment gateway (Razorpay / Cashfree)
No gateway is bundled and no payment success is ever faked. Implement the adapter in `src/services/paymentGateway.ts`:
```ts
registerPaymentGateway({
  id: 'razorpay',                       // must equal PaymentSession.gateway from /payments/initiate
  async open(session) {                 // session.gatewayPayload = whatever /payments/initiate returned
    // open the SDK checkout here…
    return { status: 'success', payload: { /* raw gateway response: payment id, signature… */ } };
    // or { status: 'cancelled' } / { status: 'failed', message }
  },
});
```
The payload is forwarded untouched to `POST /payments/verify`.

## Development mock mode
When `EXPO_PUBLIC_API_BASE_URL` is **not set** in a dev build (`__DEV__`), the services use `src/data/checkoutDevMock.ts`
and every screen shows a **"Development mock data"** banner. When a base URL **is** set, mocks are never used — failures show errors/retry.
The mock can never succeed at payment or place an order (`createOrder` / `initiatePayment` reject); the Payment screen has a
dev-only **Preview confirmation screen** button that opens the confirmation UI flagged `Development preview — no order was placed`.

## Map selection (optional)
`react-native-maps` + `expo-location` (device geocoder). Android needs a Google Maps API key in a dev/production build
(`android.config.googleMaps.apiKey` in app config); Expo Go works for trying it. Not available on web (a message is shown; manual entry works).
Coordinates are sent only if the customer confirmed a pin (`latitude`/`longitude` on `AddressInput`).
