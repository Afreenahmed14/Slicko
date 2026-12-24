# SLICKO Stage 11 – Mobile Authentication & Session Integration

## Implemented
- Customer registration and login call the backend `/auth/register` and `/auth/login`.
- Seller application calls `/seller/auth/register`; application remains pending until admin approval.
- Approved seller login calls `/seller/auth/login`.
- Admin login uses `/auth/login`; the backend role, not the role selector, determines the destination.
- Backend session responses now include the rotating refresh token as well as the access token. The existing HttpOnly cookie remains set for web clients.
- Native refresh and logout accept the refresh token in the JSON body, because React Native cookie persistence is not assumed.
- Access and refresh tokens are stored using Expo SecureStore, not the profile's AsyncStorage store.
- Protected API calls attach the access token. A 401 triggers one single-flight refresh attempt and retries the original request once.
- Logout calls the backend and clears local tokens/profile state even if the network is unavailable.
- Customer tabs redirect seller/admin sessions to role-specific routes. Seller/admin routes verify the saved role and load their backend dashboard APIs.

## Required dependency installation
Expo SecureStore is a native module. From `Mobile` run:
```powershell
npx expo install expo-secure-store
npm install
```
This resolves the correct SecureStore version for the installed Expo SDK and refreshes `package-lock.json`. Then run:
```powershell
npm run typecheck
npx expo-doctor
```

## Backend changes
`backend/src/modules/auth/auth.controller.js` now returns `refreshToken` from `issueSession()`. The refresh and logout controllers accept either the existing `slicko_refresh` cookie or `req.body.refreshToken`. The refresh token remains hashed in MongoDB session records and is rotated on every successful refresh.

## Manual test sequence
1. Customer: register with email/password; verify user role `customer` in MongoDB; close/reopen app; call a protected endpoint.
2. Customer: login; verify `Authorization: Bearer ...` is present on a protected request.
3. Token refresh: use a short access-token expiry in a disposable test environment; call a protected endpoint after expiry; verify refresh succeeds, token rotates, and the original request is retried once.
4. Logout: verify the refresh session is removed from MongoDB and SecureStore tokens are cleared; protected API calls should return 401.
5. Seller: register a seller application; verify status `pending` and role `customer`; seller login must be rejected.
6. Admin: login with an admin account; verify role `admin` and admin dashboard endpoint access.
7. Admin approves seller; verify seller profile status `approved` and user role changes to `seller`.
8. Seller: login after approval; verify seller dashboard loads; attempt admin endpoint and expect 403.
9. Customer: attempt seller/admin endpoint and expect 403.
10. Verify a bad password, expired refresh token, disabled account and offline server all show errors without creating a fake local login.

## Limitations / next fixes
- Seller/admin dashboard routes currently provide a functional authenticated entry point with live dashboard data; full seller/admin screen workflows still need UI integration.
- Customer registration is email/password because that is what the current backend supports. OTP login is not implemented in the backend.
- Password reset screens are not wired yet.
- Access/refresh token values must never be logged or copied into reports.
- Full TypeScript compilation, Android/iOS runtime tests and live MongoDB refresh-rotation tests were not run in this packaging environment (native dependencies and a live backend/database are unavailable).
- Razorpay remains deferred.
