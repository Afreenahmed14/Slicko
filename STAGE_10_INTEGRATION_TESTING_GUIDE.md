# SLICKO Stage 10 – Complete Integration Testing

## What was checked in this packaging environment
- Parsed every backend JavaScript file with `node --check`: **108 files, zero syntax failures**.
- Added role-boundary security tests:
  - customer cannot access seller products/orders
  - seller cannot access admin dashboard/seller moderation
  - seller cannot access customer cart/orders
  - unauthenticated requests are rejected
- Replaced the stale seller auth integration test. The real backend flow is: seller registration creates a customer account + pending application; admin approval changes the user role to seller; only then can seller login succeed.
- Corrected the review route ObjectId validation regex.
- Confirmed no local MongoDB server is reachable in this environment and neither backend nor mobile `node_modules` is included. Therefore Jest, live database transactions, and TypeScript compilation were **not run**.

## Important integration blockers discovered
1. **Mobile authentication is not wired to the shared API client yet.** `Mobile/src/services/authToken.ts` defaults to returning `null`, and no `setAuthTokenProvider(...)` registration was found. Protected customer/seller/admin requests will therefore receive HTTP 401 until the app's real token store is connected. `LoginScreen.tsx` still contains a TODO for this.
2. **Seller/admin screens are not yet proven connected.** Stage 9 added service functions and endpoint constants, but this does not prove every screen calls them. UI wiring and role-specific login/session handling must be completed and tested.
3. **Seller registration workflow is admin-gated.** A newly registered seller remains a customer with a pending seller application. Admin approval changes the role to seller. The mobile app must reflect this pending/approved state and use the seller login endpoint only after approval.
4. **Seller product model distinction remains.** Seller portal product routes currently use the customer storefront `CustomerProduct` model; admin catalogue moderation uses the separate `Product` model. Verify model/ID mapping before expanding inventory administration. Do not assume these collections are interchangeable.
5. **Image upload is not tested.** Seller image endpoints require multipart form data; the shared mobile API client currently serializes JSON.
6. **End-to-end checkout requires a MongoDB replica set** because order/stock operations use transactions. A standalone MongoDB instance is insufficient for those transaction tests.

## Run tests on Windows

### 1. Backend
Open PowerShell:
```powershell
cd C:\path\to\slicko\backend
# Keep your normal local .env separate. Add a disposable database URI:
# MONGODB_TEST_URI=mongodb://127.0.0.1:27017/slicko_test
# For checkout/order transactions, use a local or hosted MongoDB replica set.
.\scripts\stage10-preflight.ps1
```
The script refuses a test URI whose database name does not contain `test`, installs dependencies with `npm ci` if needed, then runs Jest. Tests can drop the named test database; never point it at production or your normal development database.

### 2. Mobile TypeScript
```powershell
cd ..\Mobile
npm ci
npm run typecheck
```

### 3. Manual account matrix
Use separate test accounts and verify:
| Request | Customer | Approved seller | Admin |
|---|---:|---:|---:|
| Customer cart/orders | Allow | Deny | Deny |
| Seller products/orders | Deny | Allow own records only | Deny |
| Admin dashboard/seller moderation | Deny | Deny | Allow |
| Approve/reject/suspend seller | Deny | Deny | Allow |

Also test that seller A cannot read seller B's product/order/shipment, and customer A cannot read customer B's order, address, return or tracking details.

### 4. Shopping journey
1. Register/login as customer; confirm access token is attached to every protected request.
2. Load categories/products; add/update/remove cart items; verify stock and totals against MongoDB.
3. Select an owned address; validate checkout; place a COD test order with an idempotency key.
4. Repeat the same idempotency key; confirm no duplicate order and no second stock decrement.
5. Cancel an eligible unshipped order; verify stock restoration.
6. Deliver a test order through authorized tracking events; verify customer tracking and seller shipment views.
7. Submit a review only for a delivered product; confirm it remains pending until moderation.

## Exit criteria before payment gateway
- Backend Jest suite passes against disposable test DB.
- Mobile `npm run typecheck` passes.
- Customer, seller and admin role matrix passes.
- No protected API request is sent without a real access token.
- Stock/order transactions and idempotency checks pass.
- No fake customer-facing order, wallet, coupon or delivery data.
- Razorpay remains out of scope until these checks pass.
