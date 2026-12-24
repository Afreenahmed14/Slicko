# SLICKO Frontend Website

> ## Backend integration (API v1)
> The storefront now talks to the SLICKO backend described in `SLICKO_COMPLETE_API_CATALOG.pdf`.
> Set `VITE_API_BASE_URL` in `.env` (see `.env.example`, default `http://localhost:5000/api/v1`).
> All routes live in `src/config.js`; all calls live in `src/api/services.js`; the HTTP client (`src/api/client.js`) sends `credentials: 'include'` for the `slicko_refresh` cookie and, on a 401, calls `POST /auth/refresh` once and retries.
>
> | Screen | POST call(s) |
> |---|---|
> | Sign up / Sign in | `/auth/register`, `/auth/login` |
> | Forgot / reset password | `/auth/forgot-password`, `/auth/reset-password` (token from the e-mail link: `/login?token=…`) |
> | Session restore / log out | `/auth/refresh`, `/auth/logout`, `/auth/logout-all` (Settings → Security) |
> | Settings → Security | `/users/me/password` |
> | Addresses (account + checkout) | `/users/me/addresses` |
> | Add to bag / wishlist | `/cart/items`, `/wishlist/items` |
> | Checkout | `/orders` (with `Idempotency-Key`), `/payments/orders/:id/razorpay`, `/payments/orders/:id/verify` |
> | Track order | `/orders/:id/cancel`, `/returns/orders/:id`, pay-now retry |
> | Seller/admin (service only) | `/products`, `/products/:id/images` as multipart — `sellerProducts` in `src/api/services.js`, no screen yet |
>
> Not called from the customer UI by design: `/tracking/scan`, `/webhooks/*`, `/admin/*`, `/returns/:id/review|received|refund`.
>
> **Confirm against the backend commit** (the PDF does not specify them): the `addAddress` field names (`toAddressPayload`), the `paymentMethod` values (`PAYMENT_METHOD` in `config.js`), the `cancelOrder` body (`reason`), the `changePassword` body (`currentPassword`, `newPassword`) and the order/cart response shapes (`normOrder`, `toUiCartLine`).
>
> The product list is loaded from `GET /products`; if the API is unreachable the old sample catalogue is shown, but sample products cannot be bought (they have no backend id).
>
> The notes below describe the earlier frontend-only prototype.


Premium React + Vite storefront prototype. This version is frontend-only: product catalogue, category navigation, cart, wishlist, demo sign-in, profile and checkout state are handled in the browser.

## Run locally

```bash
npm install
npm run dev
```

## Products and images
Products load from two free public APIs, DummyJSON and FakeStore API, so every product has its own photo and no picture is repeated (duplicates are also filtered out in code). An internet connection is required. Each API item is mapped to one department in `src/api.js`, so Men's Clothing only shows men's items and Women's Clothing only women's. Sub-category chips are built from the loaded products.

The free APIs have no kids' wear, so the Kids' & Baby department was removed. To add more products, extend the `DUMMY_RULES` table in `src/api.js` or point `loadCatalog()` at your own backend.

## Backend integration later

Product objects use a consistent shape (plus `collections` for extra departments) (`id`, `title`, `description`, `price`, `rating`, `category`, `parentCategory`, `subcategory`, `thumbnail`, `images`, `stock`, `brand`, `discountPercentage`, `sizes`). The data access functions are isolated in `src/api.js`. Later, replace the local catalogue implementations in that file with `fetch()` calls to your Node/Express endpoints while keeping the same returned product shape. The React pages and product cards can then remain mostly unchanged.

No backend, database, real authentication or payment gateway is included or required for this frontend demo.

## What's new
- **White-screen fix:** the catalogue crashed because the "Women Dresses" image list was missing in `src/api.js`. It is added, and a missing list can no longer crash the site. An error screen now replaces any blank page.
- **My profile** (opens after login): upload or remove a profile photo; edit name, email, mobile, alternate mobile, date of birth and gender; full address book (name, mobile, pincode, state, city, house, area, landmark, Home/Work/Other, default address).
- **Account menu:** My orders (search + tabs), My returns, Wishlist, My coupons, Browsing history, Payment methods, Saved addresses, Notifications (All / Unread), Following sellers, Settings (password, address, language, notifications, dark mode), Change password, Help & contact, Log out with a confirmation.
- **Checkout:** choose a saved address or add one, payment options, voucher codes (SLICKO10, WELCOME200, FREESHIP), price / delivery fee / total.
- **Orders:** order details with expected delivery date, tracking ID and status steps; cancel before delivery; return after delivery. In this demo an order advances one step per minute.
- **Mobile:** bottom tab bar (Home, Categories, Sellers, Cart, Account) plus Categories and Sellers pages.
- Watches, Bags and Home sections now have products, and sneakers / kids use their own pictures.

All data (profile, photo, addresses, orders…) is stored in this browser's localStorage. Sign-in and payments are demos. The language setting only remembers your choice (no translations yet), and the contact details on the Help page are placeholders.

## Latest update: login redirect + forgot password
- **After login you now land on the Home page** (`/`), not the profile page. This applies after every login, including after logging out and signing in again.
- **Forgot password** on the Sign in screen: enter your email → get a 6-digit code (valid 10 minutes) → set a new password → sign in. In this frontend-only demo no email is sent, so the code is shown on screen. Replace the functions in `src/api.auth.js` with real API calls when you add a backend.
- Sign up now stores the account (salted SHA-256 password hash, in localStorage) so sign in verifies the password.
- Note: accounts created in the older version have no stored password; please sign up again once.

## Latest update: account area
- **Payment history** added to the account menu (`/account/payment-history`): lists every payment from the user's orders (method, order and transaction reference, date, amount, status: Paid / Pay on delivery / Refund initiated / Refund pending) with All / Paid / Pending / Refunds tabs and totals. It is built from orders placed in this browser; connect your payments API in `PaymentHistoryPage` later.
- **Removed** Browsing history and Change password from the account menu, settings and routes (old links redirect to the profile). Forgot password on the sign-in screen still works.
- **Profile screen fitted to the site:** compact sticky sidebar, profile card with stats on one row, tighter typography and spacing, and a mobile layout that clears the bottom tab bar.


## Updated project structure
- `src/pages/cart/Cart.jsx` and `Cart.css` contain the shopping bag page and its page-specific styles.
- `src/pages/Store.jsx` and `src/pages/Account.jsx` retain shared feature components used by their route-level page modules. The actual route screens are organized in subfolders under `src/pages/`.
- `src/styles/` is split into foundation, header, home, product cards, shop, product details, account, authentication and footer stylesheets. There is no longer one monolithic `styles.css`.
- Category collection photography is rendered as lazy-loaded images instead of CSS background downloads. Product cards and gallery images use asynchronous decoding and lazy loading where appropriate.
- Brand product images are assigned unique catalogue photos when the product APIs provide enough unique images; duplicate product image URLs are filtered from the catalogue.
- Men's local labels: Campus Sutra, The Souled Store, Highlander, Killer and DENIMHOLIC. Women's local labels: Miss Chase, DressBerry, SASSAFRAS, Tokyo Talkies and Ketch.


## Latest update: fashion-only brand imagery, product motion and page folders
- Men's and women's brand edits now use their own fashion-photo collections. Curated brand photos are no longer replaced by random demo API images (which could include home, kitchen or electronics products).
- Each brand still has five clothing items with apparel size options. Men's local labels: Campus Sutra, The Souled Store, Highlander, Killer and DENIMHOLIC. Women's local labels: Miss Chase, DressBerry, SASSAFRAS, Tokyo Talkies and Ketch.
- Product detail images respond to mouse movement with a 3D-style tilt. The **AUTO ROTATE VIEW** control animates the product image; this is a visual effect on the available product photo, not a multi-angle 360-degree product scan.
- Page components are organized under `src/pages/`, with a matching `.jsx` and `.css` file for Home, Shop, Product, Cart, Wishlist, Login, Checkout, Categories, Sellers, FAQ, Help, Order Success and account screens. Shared catalogue helpers are in `src/pages/shared/CatalogShared.jsx`. Each account feature (profile, addresses, orders, returns, coupons, payments, payment history, following, notifications, settings and tracking) also has its own nested `.jsx`/`.css` pair. Shared design tokens and site chrome remain in `src/styles/` and `src/components/`.
- Page-specific styles are imported by their page modules instead of loading all page styles from `main.jsx`.


## Backend connection note

This ZIP contains the SLICKO frontend. The API server must be started separately for live catalogue, authentication, cart, and order endpoints. For local development, set `VITE_API_BASE_URL=http://localhost:5000/api/v1` in your frontend `.env` file (not HTTPS), start the backend so it listens on port `5000`, and restart Vite after changing `.env`. If the backend is not running, API requests will still fail; changing the URL alone cannot start the server.


## Frontend-only mode (no backend required)

The storefront catalogue and collection browsing use the bundled curated catalogue plus public product APIs. Do not install or start backend dependencies. Leave `VITE_API_BASE_URL` unset. Run `npm install` and `npm run dev`. Server-only operations such as real order placement, payment processing and account endpoints require a backend and are intentionally unavailable in this frontend-only build.

## Fashion Reels video playback

The Reels page now uses Mixkit's direct MP4 media URL pattern (`/videos/{id}/{id}-720.mp4`) for the bundled fashion clips. Clicking a reel opens a native HTML5 video player with controls, muted autoplay, looping, and inline playback. If a Pexels API key is available, set `VITE_PEXELS_API_KEY` in a local `.env` file to fetch portrait fashion videos from the Pexels video-search endpoint; otherwise the bundled Mixkit clips are used. Do not commit the `.env` file or expose a private API key.
