# SLICKO Backend Structure

This package contains the backend source for the SLICKO marketplace.

- `src/modules/admin`: admin moderation and dashboard APIs.
- `src/modules/customers`: customer storefront, cart, wishlist, orders, payments, returns, tracking and webhooks.
- `src/modules/sellers`: seller registration, approval-aware portal, store, products, dashboard and orders.
- `src/modules/delivery`: delivery partner and admin delivery APIs.
- `src/modules/auth`, `users`, `categories`, `homepage`, `newsletter`, `notifications`: shared platform modules.

## Important integration note

The admin moderation catalogue (`src/modules/products/product.model.js`) and customer storefront catalogue (`src/modules/customers/products/product.model.js`) currently have different schemas and are deliberately registered under distinct Mongoose model names to prevent model overwrite errors. They are not yet a unified catalogue/collection. A data migration and schema/API alignment is required before admin moderation can manage every customer-facing product. Review this before production deployment.

Seller registration creates a pending seller application. Admin approval changes the seller status and user role. Seller login/store access requires an approved seller. Existing databases may need a migration for legacy seller profiles and status values.

## Setup

1. Use Node.js 20 or newer.
2. Copy `.env.example` to `.env` and fill in real secrets and service credentials.
3. Run `npm ci`.
4. Run `npm test`.
5. Run `npm run dev`.

Do not commit `.env`, credentials, API keys, or production database URLs.
