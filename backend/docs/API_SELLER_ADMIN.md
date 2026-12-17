# SLICKO API: Seller and Admin

Base URL (development): `http://localhost:5000/api/v1`
(The team PDF writes `/api/...`; the code uses `/api/v1/...`.)

## Conventions

**Authentication.** Log in with `POST /auth/login`, then send the access token on protected routes:

```
Authorization: Bearer <accessToken>
```

Access tokens expire after 15 minutes. Log in again when you get `401 Invalid or expired access token`.

**Roles.** `customer` (default), `seller` (after an admin approves the seller application), `admin`.

**Success response**

```json
{ "success": true, "message": "optional", "data": { } }
```

**Error response**

```json
{ "success": false, "message": "Validation failed", "details": { "fieldErrors": { "body": ["Required"] } } }
```

`details` appears only for validation errors.

**Status codes.** `200` OK, `201` created, `400` validation failed, `401` missing or invalid token, `403` wrong role, seller not approved, or product blocked, `404` not found, `409` conflict (duplicate, already blocked, not enough stock).

**Pagination.** List routes accept `page` (default 1) and `limit` (default 10, max 50) and return `pagination: { page, limit, total, pages }`.

**IDs.** All IDs are 24-character MongoDB ObjectIds.

---

## Seller account

| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | `/sellers/apply` | logged-in user | Apply to become a seller |
| GET | `/sellers/me` | logged-in user | View own seller application and profile |
| GET | `/sellers/me/dashboard` | approved seller | Product counts, total stock, low stock |

**POST /sellers/apply**

```json
{
  "storeName": "My Store",
  "description": "optional",
  "contactEmail": "optional@example.com",
  "contactPhone": "9999999999",
  "gstNumber": "optional, valid GST format",
  "pickupAddress": {
    "line1": "12 Test Road", "line2": "optional",
    "city": "Bengaluru", "state": "Karnataka",
    "postalCode": "560001", "country": "optional"
  }
}
```

Returns `201` with the seller, `status: "pending"`. A seller's `status` is `pending`, `approved`, `rejected` or `suspended`.

**GET /sellers/me/dashboard** returns:

```json
{ "products": { "total": 1, "draft": 0, "active": 1, "blocked": 0 },
  "totalStock": 40,
  "lowStock": [{ "productId": "...", "name": "...", "sku": "...", "stock": 3 }] }
```

Low stock means a variant with 5 or fewer units. Order and sales figures are not included yet.

---

## Seller products (role: seller, status approved)

Base path: `/seller/products`. Everything here is limited to the logged-in seller's own products. Another seller's product returns `404`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/seller/products` | Create a product |
| GET | `/seller/products?status=&page=&limit=` | List own products (`status`: draft, active, blocked) |
| GET | `/seller/products/:productId` | View one |
| PATCH | `/seller/products/:productId` | Update (send at least one field) |
| PATCH | `/seller/products/:productId/variants/:variantId/stock` | Set stock of one variant |
| DELETE | `/seller/products/:productId` | Delete |

**POST /seller/products**

```json
{
  "categoryId": "<active category id>",
  "name": "Cotton T-Shirt",
  "brand": "optional",
  "description": "optional, max 5000",
  "images": [{ "url": "https://...", "alt": "optional" }],
  "variants": [
    { "sku": "TS-BLK-M", "size": "M", "color": "Black", "mrp": 699, "price": 499, "stock": 20 }
  ],
  "status": "draft"
}
```

Rules: 1 to 50 variants; SKUs must differ within a product (stored in upper case); `price` cannot be more than `mrp`; `stock` is a whole number, 0 or more; at most 10 images; `status` is `draft` (default) or `active`. The server sets `seller` and `slug`. Returns `201`.

**PATCH /seller/products/:productId** accepts any of the create fields. Notes:

- `variants` **replaces the whole list**, so always send every variant. A variant that keeps the same `sku` keeps its `_id`.
- If the product is `blocked`, the seller cannot change its `status` (`403`).

**PATCH .../stock** body: `{ "stock": 40 }`.

**DELETE** is refused with `403` if the product is blocked.

---

## Admin (role: admin)

Base path: `/admin`. Any non-admin gets `403`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/admin/dashboard` | Totals for users, sellers by status, products by status |
| GET | `/admin/sellers?status=&page=&limit=` | List seller applications |
| PATCH | `/admin/sellers/:sellerId/approve` | Approve (the user's role becomes `seller`) |
| PATCH | `/admin/sellers/:sellerId/reject` | Reject, body `{ "reason": "3 to 500 characters" }` |
| PATCH | `/admin/sellers/:sellerId/suspend` | Suspend an approved seller, body `{ "reason": "3 to 500 characters" }` |
| PATCH | `/admin/sellers/:sellerId/reinstate` | Reinstate a suspended seller |
| GET | `/admin/products?status=&page=&limit=` | List all products |
| GET | `/admin/products/:productId` | View one product |
| PATCH | `/admin/products/:productId/block` | Block, body `{ "reason": "3 to 500 characters" }` |
| PATCH | `/admin/products/:productId/unblock` | Unblock (product returns to `draft`) |

Notes:

- `:sellerId` is the **seller record's** `_id`, not the user's `_id`.
- Blocking an already blocked product, or unblocking one that is not blocked, returns `409`.
- A user can have only one seller application. A second `POST /sellers/apply` returns `409`, even after a rejection.

---

## Internal: stock reservation (for checkout)

File: `backend/src/modules/products/inventory.service.js`

```js
const { reserveStock } = require("../products/inventory.service");
await reserveStock([{ productId, variantId, quantity: 2 }]);
```

Reduces stock in one atomic step, only if the product is `active` and enough stock remains. If any item fails, nothing is reduced and it throws `409 Not enough stock or product unavailable`. Call it once when an order is placed.

There is no release function yet. When an order is cancelled or a payment fails, the stock must be added back (to be built together with orders).

---

## Not built yet

- Seller and admin order routes, and sales figures on the dashboards (waiting for cart, checkout and the order model)
- Public product browsing for customers
- Payments and image upload