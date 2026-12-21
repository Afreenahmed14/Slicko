# SLICKO — Home page (reference-screenshot build)

## Run
    npm install && npx expo start      # npm run typecheck

## Adding the fashion photography (important)
No photos ship in this build. Every image slot shows a brand-tinted fallback until you add one:
1. Put images in `src/assets/fashion/` (see the README there for sizes).
2. Register each in `src/data/images.ts`, e.g.  'hero-new-arrivals': require('../assets/fashion/hero-new-arrivals.jpg')
3. Or let the backend send `imageUrl` per item (overrides the registry).

## Backend
Set `EXPO_PUBLIC_API_BASE_URL`. Endpoints are in `src/services/home.ts` (+ search.ts, newsletter).
Without it: dev builds (`__DEV__`) use `src/data/devMock.ts`; production builds show a "Not connected" state with Retry.
Reviews, brands and rewards have NO mock data (never fabricated).
Optional env: EXPO_PUBLIC_SOCIAL_INSTAGRAM / _FACEBOOK / _YOUTUBE / _PINTEREST, EXPO_PUBLIC_APP_STORE_URL, EXPO_PUBLIC_PLAY_STORE_URL

## Locked files (unchanged)
src/components/navigation/FloatingTabBar.tsx, src/hooks/useTabBarMetrics.ts, src/assets/images/slicko-logo-full.png
`slicko-logo-full-transparent.png` is the same artwork with only the flat white backdrop removed (used on the pink canvas, light mode).
To revert: remove `transparent` from <Logo> in HomeHeader.tsx.
