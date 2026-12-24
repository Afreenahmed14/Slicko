# SLICKO Backend

See [STRUCTURE.md](./STRUCTURE.md) for module ownership, setup and important integration notes.

# SLICKO Backend — Phase 1

A standalone Node.js + Express + MongoDB backend foundation for the SLICKO multi-vendor marketplace.

## Phase 1 includes
- Express application, environment validation and MongoDB connection
- Customer registration and login
- Short-lived access JWT and rotating refresh-token sessions
- Logout and logout-all
- Current-user profile and profile update
- Address book CRUD
- Role-based access middleware for customer, seller, admin, delivery and support roles
- Category model, public category API and seed command for the 19 categories/collections in the functional blueprint
- Central error handling, Zod validation, security headers, rate limiting and request logging
- Jest/Supertest API tests

## Requirements
- Node.js 20+
- MongoDB Atlas database or local MongoDB

## Setup
```bash
npm install
copy .env.example .env
```
On PowerShell, `copy` works. Edit `.env` and set `MONGODB_URI`, `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.

Start development server:
```bash
npm run dev
```
API base URL: `http://localhost:5000/api/v1`

Health check:
```http
GET /api/v1/health
```

Seed categories:
```bash
npm run seed:categories
```
(If you use this script, run it with `node src/scripts/seedCategories.js`.)

## Authentication
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/logout-all`
- `GET /api/v1/users/me`
- `PATCH /api/v1/users/me`
- `GET /api/v1/users/me/addresses`
- `POST /api/v1/users/me/addresses`
- `PATCH /api/v1/users/me/addresses/:addressId`
- `DELETE /api/v1/users/me/addresses/:addressId`

Send access token as:
`Authorization: Bearer <accessToken>`

Refresh token is returned in a secure, HttpOnly cookie. In local HTTP development the cookie is not marked Secure. Configure HTTPS in production.

## Important implementation notes
- Public registration always creates a `customer`; clients cannot self-assign privileged roles.
- Seller accounts must be created through the future seller onboarding and admin approval workflow.
- Admin creation is intentionally not exposed as a public API. Create the first admin through a controlled database/operations procedure.
- Refresh tokens are stored only as SHA-256 hashes in the database and are rotated on refresh.
- This is Phase 1, not the complete marketplace. Payment, courier, seller, catalogue/product, order and return modules are scheduled for later phases.
- Before production: configure HTTPS, allowed origins, secrets, backups, monitoring, email verification and password reset provider.


## Product catalogue and Cloudinary (Stage 1)

Install dependencies with `npm install`.

Add the Cloudinary values to `.env` (never commit `.env`):
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Public customer endpoints:
- `GET /api/v1/products`
- `GET /api/v1/products/:productId`
- `GET /api/v1/categories`

Seller/admin endpoints (Bearer access token required):
- `POST /api/v1/products` (multipart/form-data; images field can contain up to 8 files)
- `PATCH /api/v1/products/:productId`
- `DELETE /api/v1/products/:productId` (soft delete)
- `POST /api/v1/products/:productId/images` (multipart/form-data, images field)
- `DELETE /api/v1/products/:productId/images (JSON body: { "publicId": "..." })`

Product list query parameters:
`search`, `category`, `brand`, `minPrice`, `maxPrice`, `inStock=true`, `featured=true`, `sort=newest|price_asc|price_desc|name_asc|popular`, `page`, `limit`.

Image constraints: JPG, PNG, WEBP or AVIF; 5 MB per file; max 8 images per product.
The API uploads image buffers to Cloudinary. MongoDB stores secure image URLs and Cloudinary public IDs, not image binaries.
