# SLICKO — Stage 1 (theme, app shell, header, bottom navigation)

## Run
    npm install
    npx expo start        # press a / i, or scan the QR with Expo Go
    npm run typecheck

## Optional backend
Create `.env`:
    EXPO_PUBLIC_API_BASE_URL=https://your-api.example.com
Without it, search shows a "not connected yet" state (no fake data).

## Key files
- src/theme/colors.ts      official brand palette + gradient (locked) and UI neutrals
- src/components/common/Logo.tsx   displays src/assets/images/slicko-logo-full.png unmodified
- src/components/header/*  header, glass search, location sheet
- src/components/navigation/FloatingTabBar.tsx  floating pill + raised gradient Cart
- app/(tabs)/*            Home, Explore, Cart, Wishlist, Profile
- src/screens/homeSections.ts  the 18 sections in final order (placeholders until Stages 2-5)

---
## Cart / Address / Checkout upgrade
See `API-INTEGRATION.md`. New code: `src/services/{cart,address,coupon,checkout,payment,orders}.ts`, `src/hooks/{useCart,useAddresses,useCheckout,usePayment}.ts`,
`src/screens/{Cart,AddressSelection,AddressForm,AddressMap,OrderSummary,Payment,OrderConfirmation}Screen.tsx`, routes in `app/checkout/`.
Run `npm install` first (new deps: react-native-maps, expo-location, @react-native-community/netinfo).

### Cart entry animation (v2)
`src/components/cart/{CartOpeningAnimation,TrolleyParts,cartEntranceMath,CartReveal}.tsx` + `src/hooks/useCartEntrance.ts`.
Reanimated + SVG layers (no new dependencies). Full sequence once per app launch, short reveal on later visits, none within 20 s, fade-only with reduced motion.

### Cart entry animation (v3 — holographic product-to-cart)
`src/components/cart/{CartHoloAnimation,HoloParts,holoMath}.tsx`, `src/hooks/useCartEntrance.ts` (replaces the trolley overlay).
Reanimated + SVG, no new dependencies. Uses the customer's real cart lines/images; plays on Cart focus only (never on cart updates).

### Global header, GPS location, navigation
`components/header/{GlobalHeader,LocationSelector,LocationSheet}.tsx`, `store/deliveryLocation.ts`, `hooks/useDeliveryLocation.ts`, `screens/VibesScreen.tsx`.
Tab order: Home · Vibes · Explore (raised centre) · Cart · Profile. Wishlist & Notifications are hidden tabs opened from the header.
