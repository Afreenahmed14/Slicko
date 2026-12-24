# SLICKO website ↔ backend (phase 1)

| Feature | Endpoint (under /api/v1) | Auth |
|---|---|---|
| Register / login / logout | POST /auth/register, /auth/login, /auth/logout, /auth/logout-all | logout-all only |
| Session / refresh | GET /users/me, POST /auth/refresh | token / cookie |
| Forgot / reset password | POST /auth/forgot-password, /auth/reset-password | public |
| Change password | POST /users/me/password | yes |
| Products, categories | GET /products, GET /categories | public |
| Cart | GET, DELETE /cart; POST /cart/items; PATCH, DELETE /cart/items/:productId | customer |
| Wishlist | GET /wishlist; POST /wishlist/items; DELETE /wishlist/items/:productId | customer |
| Addresses | GET, POST /users/me/addresses; PATCH, DELETE .../:addressId | yes |
| Checkout | POST /orders/checkout/summary; POST /orders; GET /orders | customer |
| Online payment | POST /payments/orders/:orderId/razorpay and /verify | customer |
| Campaigns, offers, brands, newsletter | GET /homepage/*; POST /newsletter/subscribe | public |

## Run
1. Backend: `npm install`, then start it as you do for the mobile app.
2. Website: set `VITE_API_BASE_URL` in `.env` to the SAME backend the mobile app uses, then `npm install && npm run dev`.
3. The website's address must be listed in the backend's CLIENT_ORIGINS (localhost:5173 already is).

## Testing
`vite build` passes. No endpoint has been called against a running backend.
