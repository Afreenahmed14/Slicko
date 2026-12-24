# SLICKO Stage 11 – Authentication Integration

Read `STAGE_11_AUTH_INTEGRATION_NOTES.md` first.

This package connects the mobile app to backend customer/seller/admin authentication, stores access and refresh tokens with Expo SecureStore, refreshes access tokens once after a 401, revokes sessions on logout, and adds role-specific dashboard entry routes.

Before running `npm ci`, run `npx expo install expo-secure-store` from `Mobile` so Expo resolves the SDK-compatible native package and updates the lockfile. Then run `npm install` and `npm run typecheck`.

No payment gateway changes are included.
