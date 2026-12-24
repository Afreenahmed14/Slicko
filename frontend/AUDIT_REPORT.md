# SLICKO website: final verification, 24 December 2026

## Status
**Not complete.** Flows listed as tested work against your backend code on a temporary local database. Nothing was run against your real server or database.

## API to page mapping
"Browser" = clicked through in headless Chrome. "Service" = website service function called against the backend.

| Feature | Page | Endpoint (/api/v1) | Website | Tested |
| --- | --- | --- | --- | --- |
| Register, login, logout | /login | POST /auth/register, login, logout | Yes | Browser |
| Token refresh, session | all pages on load | POST /auth/refresh, GET /users/me | Yes | Service |
| Forgot, reset password | /login | POST /auth/forgot-password, reset-password | Yes | Browser |
| Logout everywhere | /account/settings | POST /auth/logout-all | Yes | No |
| Profile, password | /account, /account/settings | PATCH /users/me, POST /users/me/password | Yes (name, phone) | Service |
| Addresses | /account/addresses, /checkout | GET, POST, PATCH /users/me/addresses | Yes | Service |
| Address delete | /account/addresses | DELETE /users/me/addresses/:id | Yes | Service |
| Products, categories | /, /shop, /categories, /deals, /brands, /product/:id | GET /products, /categories | Yes (search and filters run in the browser) | Service |
| Cart | /cart, /product/:id | GET /cart, POST and PATCH /cart/items | Yes | Browser and service |
| Cart remove, clear | /cart | DELETE /cart/items/:id, /cart | Yes | Service |
| Save for later | none | POST /cart/items/:id/save-for-later, /cart/saved/:id/move-to-cart | No | No |
| Wishlist | /wishlist | GET /wishlist, POST and DELETE items | Yes (clear not used) | Browser and service |
| Checkout, COD order | /checkout, /cart (fee) | POST /orders/checkout/summary, POST /orders | Yes | Browser and service |
| Checkout validate, invoice | none | POST /orders/checkout/validate, GET /orders/:id/invoice | No | No |
| Orders, cancel | /account/orders, /track/:orderId | GET /orders, /orders/:id, POST cancel | Yes | Service |
| Tracking (orders) | /track/:orderId | GET /tracking/orders/:id | Yes | Service |
| Tracking (returns) | none | GET /tracking/returns/:id | No | No |
| Returns | /track/:orderId, /account/returns | GET /returns/my, eligibility, POST /returns/orders/:id | Yes | Service |
| Return policy, detail | none | GET /returns/policy, /returns/my/:id | No | No |
| Online payment | /checkout, /track/:orderId | POST /payments/orders/:id/razorpay, verify | Yes | No (no test keys) |
| Notifications | /account/notifications | GET /notifications, PATCH :id/read | Yes | Service |
| Mark all read | /account/notifications | PATCH /notifications/read-all | No (marked one by one) | No |
| Homepage, newsletter | / (footer and newsletter not verified) | GET campaigns, offers, brands; POST subscribe | Service functions only; home sections not verified | Service |
| Collections, best sellers, banners | none | GET /homepage/collections, best-sellers, /banners | No | No |
| Server search, trending, similar, recommended, brands | none (/shop filters in browser) | GET /products/... | No | No |
| Reviews | /product/:id (list only) | GET, POST /products/:id/reviews; helpful votes | List yes, no submit form | Service; empty state in browser |
| Reels, creator follow | /reels | /explore/reels, /creators/:id/follow | Reels and likes yes, follow has no button | List in browser, like in service |
| Seller, admin, delivery, webhooks | /sellers, admin and delivery screens not audited | /seller, /admin, /delivery, /tracking/scan, /webhooks | Not audited (admin and delivery screens exist) | No |

## Test results
- Build: passes. Lint and type check: not configured (plain JavaScript).
- Service tests: 35 passed, 0 failed (the earlier run of the same script).
- Browser: register, reload session, logout, protected route, forgot and reset password (mail captured locally), login, shop, product, add to bag, coupon rejection, wishlist, COD checkout, cart delivery fee, orders, reels: all passed.
- 16 other routes loaded without page errors. No horizontal overflow at 390 and 768 px on /, /shop, /cart. This is not a visual review.
- Backend tests: 27 passed, 12 skipped, 0 failed.

## Fixed in this round
1. Browser-only auth removed from the active routes (old unused files remain in src).
2. Invented rating (4.5, 4.7) and stock (20, 24) removed; the rating row hides when there is no rating.
3. Coupons removed from the data, so none can be applied. The coupons page is now an empty list.
4. Cart delivery fee now comes from the server (needs a saved address); checkout selects a saved address that loads late.
5. Reels come from the backend, with likes saved there.
6. Product page lists approved reviews.

## Needs action on the backend side (not changed)
1. Your backend .env has no SMTP_URL, MAIL_FROM or PASSWORD_RESET_URL, so forgot password returns 503 with that file. PASSWORD_RESET_URL should be the website's /login page.
2. Review average and distribution come back as 0 (confirmed with one 4-star review).
3. Reviews start as "pending" and I found no endpoint that approves them.
4. The cart endpoint reports no delivery fee while checkout charges it. Without a saved address the cart still shows "Free".
5. Limit of 300 API requests per 15 minutes per IP. A full page load used about 10 to 12, so frequent reloads or shared networks can hit it.

## Unsupported or not done
- No backend support: coupons, saved payment methods, seller following, express delivery (the option is still shown), profile photo, gender, date of birth, alternate phone, saved reels.
- Backend support but no website screen: save-for-later, review submission and helpful votes, invoice, creator follow, return tracking.
- Not wired: server search, recommendations, trending, collections, banners, best sellers. Brand names on the home page are fixed text.
- Not tested: online payment (no test keys), email delivery by a real provider, mobile parity (no mobile source), admin and delivery screens.

## Files changed this round
src/utils.js, src/api.js, src/api/services.js, src/pages/Store.jsx, src/pages/cart/Cart.jsx, src/pages/product/Product.jsx, src/pages/reels/Reels.jsx, this report. No CSS files and no backend files changed.
