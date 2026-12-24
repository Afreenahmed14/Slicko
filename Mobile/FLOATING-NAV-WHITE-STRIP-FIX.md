# SLICKO floating navigation — full-width strip fix

## Root cause
`app/(tabs)/_layout.tsx` set `sceneStyle.paddingBottom = sceneInset` (~114 px + safe-area).
The tab scene is already full-height (the custom tab bar is an absolute sibling), but that
padding shrank the area each screen could paint, so Home/Explore gradients and placeholder
backgrounds stopped above the dock. The unpainted band beneath showed whatever was behind the
navigator: React Navigation's default scene colour `rgb(242,242,242)` (light grey in both light
and dark mode), or white once other layers were changed. Making layers transparent only changed
which colour the band showed. `tabBarStyle` is not applied to a custom `tabBar`, so it was inert.

## Fix
- `app/(tabs)/_layout.tsx`: no scene padding; scene background = theme background (hidden behind
  each screen's full-bleed canvas, correct in dark mode). Removed inert `tabBarStyle`.
- `app/_layout.tsx`: `(tabs)` no longer overrides the Stack scene to transparent.
- `src/hooks/useTabBarMetrics.ts`: new `screenBottomInset` (= dock height + gap).
- `HomeScreen`, `ExploreScreen`, `TabPlaceholder`: bottom padding inside the content uses
  `screenBottomInset`, so the last item scrolls clear of the dock while the canvas extends under it.
- `FloatingTabBar.tsx`: unchanged.

## Verified
`npx tsc --noEmit` clean. Rendered in Chromium (react-native-web, 390x844) before/after,
light + dark, on Home, Explore, Wishlist, Cart, Profile. Android device not tested here.
