import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_PILL_HEIGHT = 66;
/** How far the raised centre Cart button rises above the pill. */
export const TAB_CENTER_OVERHANG = 24;
const SIDE_MARGIN = 16;
const CONTENT_GAP = 16;

/**
 * Single source of truth for floating tab bar geometry.
 *
 * `sceneInset` is the height the floating dock occupies from the screen bottom.
 * `contentInset` is the small breathing room after the final list item.
 * `screenBottomInset` = both: use it as the bottom padding of a tab screen's
 * scroll/content container so the last item can scroll clear of the dock while
 * the screen's own background still extends underneath it.
 */
export function useTabBarMetrics() {
  const { bottom } = useSafeAreaInsets();
  const bottomOffset = Math.max(bottom, 12);
  const sceneInset = TAB_PILL_HEIGHT + bottomOffset + TAB_CENTER_OVERHANG + 12;

  return {
    pillHeight: TAB_PILL_HEIGHT,
    sideMargin: SIDE_MARGIN,
    bottomOffset,
    sceneInset,
    screenBottomInset: sceneInset + CONTENT_GAP,
    contentInset: CONTENT_GAP,
  };
}
