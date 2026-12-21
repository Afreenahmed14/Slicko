# SLICKO — Explore page + signature opening animation

## Run
    npm install && npx expo start      # npm run typecheck

## The opening animation (src/components/explore/)
- `useExploreEntrance` (src/hooks) — plays on tab focus; ignores re-entry while playing; skips replay if you bounce back
  within 1.2 s; cancels cleanly on blur; failsafe timer unmounts the overlay; tap anywhere to skip; honours reduced motion.
- `ExploreOpeningAnimation` — ONE UI-thread timeline (0→2200 ms) drives every object/trail/particle (Reanimated).
  Phases: 0–300 bag+glow+blur · 300–900 burst · 900–1400 float · 1400–1900 recede · 1900–2200 reveal.
- `FashionObjects.tsx` — original shaded vector art (dress, hoodie, sneaker, handbag, sunglasses, watch, bag), SLICKO palette only.
  Perspective rotateX/Y/Z + depth scaling give the 3D feel. To use real 3D renders, replace the entries in
  `objectsRegistry.ts` with PNG/WebP-backed components — the animation code does not change.
- Tune: object targets/sizes in `OBJECTS` (ExploreOpeningAnimation.tsx); durations in `entranceMath.ts`.

## Photography
Same as Home: register photos in `src/data/images.ts` (keys prefixed `x-`) or send `imageUrl` from the backend.

## Backend (src/services/explore.ts)
/explore/style-of-the-day, /reels, /occasions, /aesthetics, /celebrity-style, /creators, /complete-the-fit, /budget, /battles.
Dev builds fall back to `src/data/exploreMock.ts` (fictional names). Production builds show "Not connected" + Retry.
Reels play via expo-video only when the backend supplies `videoUrl`; otherwise the poster + shoppable tags are shown.

## Locked (unchanged)
FloatingTabBar.tsx, useTabBarMetrics.ts, slicko-logo-full.png, Home screen.
