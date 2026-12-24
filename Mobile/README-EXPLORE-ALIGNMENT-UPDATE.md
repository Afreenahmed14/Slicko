# SLICKO floating navigation overlap fix (v2)

## Actual layout correction

The previous update increased ScrollView bottom padding only. That helps the user
scroll the final row above the floating tab bar, but it does not stop content from
visually passing underneath the bar during scrolling.

This update corrects the layout at the navigator level:

- `app/(tabs)/_layout.tsx`: reserves a real bottom area in every tab scene using
  the shared tab-bar geometry.
- `src/hooks/useTabBarMetrics.ts`: exposes `sceneInset` for navigator reservation
  and reduces `contentInset` to a small 16 dp end-of-content gap.
- The floating tab bar's dimensions, visual design, colours and animation remain
  unchanged.

## Not changed

No API calls, backend contracts, authentication, product data, image URLs,
navigation routes, package dependencies, or screen designs were changed.

## Important

This is a source-level layout correction. It has not been run on the user's
physical Android device in this environment. Verify on-device after replacing
the project files and running `npx expo start -c`.

Incorrect creator/celebrity photos are a separate data issue: if the backend
returns `imageUrl`, that remote URL takes precedence over local demo images.
Those records must be corrected at the data source.
