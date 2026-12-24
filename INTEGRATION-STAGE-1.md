# SLICKO Mobile + Backend Integration — Stage 1

This is a working integration snapshot based on the uploaded `Mobile.zip` and `backend(8).zip` sources.

## Changes in this stage

1. Mobile saved-address calls now use the existing authenticated backend routes:
   - `GET /api/v1/users/me/addresses`
   - `POST /api/v1/users/me/addresses`
   - `PATCH /api/v1/users/me/addresses/:addressId`
   - `DELETE /api/v1/users/me/addresses/:addressId`
2. Mobile address payloads are translated to the backend's actual fields (`phone`, `line1`, `line2`, `postalCode`, `label`) and backend responses are translated back to the mobile address type.
3. Setting a default address now uses the backend's supported `PATCH` operation with `isDefault: true`.
4. Customer cart, wishlist, order and return schemas now reference the customer catalogue model (`CustomerProduct`), matching the model used by customer-facing controllers. Previously they referenced the separate seller/admin `Product` model, which could break population and relationships.

## Not completed in this snapshot

This is the first integration stage, not the completed marketplace integration. Shopping cart response normalization, product/home API contract alignment, checkout validation/summary, Vibes backend, coupons, order mapping, seller/admin workflows and real authentication UI integration remain to be completed and tested in subsequent stages. Razorpay is intentionally not part of this work.

## Configuration

Set `EXPO_PUBLIC_API_BASE_URL` in `Mobile/.env` to the backend's reachable API root, including `/api/v1`, for example:

- Android emulator: `http://10.0.2.2:5000/api/v1`
- iOS simulator: `http://localhost:5000/api/v1`
- Physical phone: `http://YOUR_COMPUTER_LAN_IP:5000/api/v1`

The physical phone and development computer must be on the same network. Do not use `localhost` on a physical phone.

## Security

The uploaded backend archive contained a real `.env` file. It is intentionally excluded from this integration ZIP. Treat credentials from that archive as exposed and rotate the MongoDB password, JWT secrets, Cloudinary credentials and any other provider secrets. Use `.env.example` as the placeholder template; never commit `.env`.

## Validation

All backend JavaScript source files passed `node --check`. Full Jest and TypeScript checks could not be completed in this environment because dependency installation did not finish; no claim of a fully tested release is made.
