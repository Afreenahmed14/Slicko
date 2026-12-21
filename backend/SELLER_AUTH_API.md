# SLICKO Seller Authentication API (Phase 1)

Base path: `/api/v1/seller/auth`

## POST /register
Creates a seller account immediately. No admin approval is required.

Required JSON fields:
- `firstName`, `email`, `password`
- `storeName`, `contactName`, `phone`
- `address.line1`, `address.city`, `address.state`, `address.postalCode`

Optional fields:
- `lastName`, `businessType`, `address.line2`, `address.country`, `gstin`, `pan`

`businessType`: `individual | sole_proprietorship | partnership | llp | private_limited | other`

Successful response: HTTP 201 with `data.accessToken`, `data.user`, and `data.seller`; refresh cookie is HTTP-only.

## POST /login
Body: `{ "email": "seller@example.com", "password": "..." }`

Only accounts with role `seller` and an active seller profile can sign in here.

## GET /me
Requires `Authorization: Bearer <accessToken>`. Returns the authenticated seller's user and store profile.

## Authentication notes
- Seller registration assigns the `seller` role on the server; clients cannot submit a role.
- Seller account and profile are active immediately; no approval workflow is used.
- The existing `/api/v1/auth/refresh`, `/logout`, and `/logout-all` session endpoints remain shared.
- The existing general `/api/v1/auth/login` excludes seller accounts; seller sign-in uses this seller-specific route.
- Email OTP verification is not part of this increment. `isEmailVerified` remains false until an email verification flow is implemented.
