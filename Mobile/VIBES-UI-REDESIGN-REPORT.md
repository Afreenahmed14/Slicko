# SLICKO Vibes — UI/UX Redesign Report

**Scope:** presentation only. Journey unchanged: Reel → Shop this look → separate Combo page → select/deselect → add to the existing cart.
Recommended Reels and AI Try-On keep their approved behaviour and API contracts.

## Files changed (11) — no protected file touched, no new dependency
| File | Change |
|---|---|
| `src/components/vibes/ReelItem.tsx` | Rewritten layout: info block + action rail side-by-side, full-width CTA below (removes the `marginRight:-58` hack and magic `bottom:128`). True 9:16 stage (centred on tablet/web). Shorter gradients so the outfit stays visible. Gradient-ring creator avatar, serif title. New CTA: light bar with overlapping thumbnails of the outfit pieces + gradient arrow. Video cross-fades in over the poster; info eases in on the active reel. |
| `app/reel/[id].tsx` | Glass close button (token-based). |
| `app/combo/[reelId].tsx` | Editorial hero (3:4, serif title overlay), creator row, collapsible description, "Full look" price card, section heading, staggered card entrance, animated validation toast, layout-mirroring skeleton, bar/header heights *measured* (replaces hard-coded `paddingBottom:230` / `top:100`). All logic (`onAdd`, wishlist, scroll-to-issue, derived totals) unchanged. |
| `src/components/vibes/ComboProductCard.tsx` | Myntra-style card: fixed 3:4 image, rating chip on image, brand → name → price / struck MRP / orange discount, check indicator on image (spring pop), dim-not-hide deselected state, sold-out scrim, in-cart pill, size chips + colour swatches in a footer, shake on missing choice. |
| `src/components/vibes/ComboSummaryBar.tsx` | Premium sticky bar: count, total (updates in the same render; a pulse draws the eye), savings pill, full-width CTA, label cross-fade, narrow-phone type scaling, max-width column on wide screens. |
| `src/components/vibes/ComboHeader.tsx` *(new)* | Back · title · animated wishlist heart · share; hairline fades in on scroll. |
| `src/components/vibes/RecommendedReels.tsx` | Editorial portrait tiles (2.4 visible), snap scrolling, creator + duration + piece-count tag, mirrored skeleton. |
| `src/components/vibes/OutfitTryOn.tsx` | Premium intro card, 3-step strip, piece thumbnails, sticky per-phase footer, **TRY THIS OUTFIT ON ME** CTA in-flow. Logic (consent, picker, run, cancel, privacy delete) untouched. |
| `src/components/vibes/TryOnParts.tsx` *(new)* | Photo guide frame, AI processing stage (scan beam, sparkles; no fake progress), **before/after drag slider** (built-in `PanResponder`, accessible increment/decrement). |
| `src/components/vibes/AddedToCartOverlay.tsx` | Spring card, pulsing ring, success haptic. |
| `src/components/vibes/vibesUi.tsx` *(new)* | Shared haptics, glass tokens, section heading. |

## Design decisions
- Colours: only locked SLICKO tokens. The raw green (`#1E9E5A`) used previously is gone; discounts/savings use `colors.highlight` (brand orange).
- Light/dark both supported through `useTheme()`; media overlays use fixed glass tokens (same in both themes).
- Animations are Reanimated/UI-thread; `useReducedMotion` respected for the looping ones.

## Verification performed
Method: production web export pointed at a local **mock backend that follows `VIBES-API-CONTRACT.md`** (served over HTTPS so the try-on secure-transport guard is exercised), driven by headless Chromium.

| Check | Result |
|---|---|
| `tsc --noEmit` | No errors in changed files. 7 pre-existing errors remain, all in protected `CartOpeningAnimation.tsx`. |
| Console / page errors across all flows (light, dark, 360×640, 390×844, 1280×800) | 0 |
| Reel layout light/dark, small phone, desktop (9:16 stage) | Pass |
| Product card alignment, sold-out, no-brand, no-MRP, no-size, single-colour items | Pass |
| Select / deselect → total + savings + count | 14,795 → 11,996 → 14,795; savings recalculated; sold-out excluded |
| Missing colour/size → scrolls to card, banner, highlight, nothing added | Pass |
| Add to cart (existing `cartActions.add`) | 5 × `POST /cart/items` with correct productId/size/colour; CTA becomes VIEW CART |
| Try-on: consent gate, upload, processing, result, compare slider, retry/save | Pass. Multipart had `consent=true`, selected items + variants, `excludedProductIds`, photo; photo `DELETE` fired |
| Dark-mode try-on, success overlay animation | Pass |

Defects found *during* verification and fixed: truncated try-on step labels; hard edge on gradient wash; success card invisible on web (nested `withTiming` in an animated style); notice banner covering the target card; CTA wrapping at 360 px; bar/header stretching on wide screens.

## NOT verified (needs a real device)
Video playback and swipe feel, haptics, native camera/gallery permissions, iOS/Android font rendering (Georgia/serif), `expo-video` `onFirstFrameRender` on native (a 1.4 s fallback reveals the video regardless), and the real try-on service. Please test on iOS and Android before release.

## Notes
- The discount orange (`#FF5A00`) on white is ~3.2:1; it is bold ≥12.5 px but below AA for small text. If strict AA is required, a darker orange token must be added to the locked palette by design.
- Slot label defaults to "OUTFIT" for tops/blazers (existing `label()` logic, unchanged).
- Still outstanding from the earlier report: `useCart.ts` has leftover `console.log('[SLICKO CART DEBUG]…')` (protected file, not touched).
