import { createStore } from './createStore';

/**
 * Presentation-only state for the Add-to-Bag animation. The cart itself (and its count) always comes
 * from the backend via useCart; `held` merely delays how many of the already-confirmed units the badge
 * shows until the folded product has landed in the cart, so the badge ticks up exactly on arrival.
 */
export const cartUi = createStore<{ held: number; bounce: number }>({ held: 0, bounce: 0 });
export const holdBadge = (n: number) => cartUi.set((s) => ({ held: s.held + n }));
export const releaseBadge = (n: number) => cartUi.set((s) => ({ held: Math.max(0, s.held - n) }));
export const bounceCart = () => cartUi.set((s) => ({ bounce: s.bounce + 1 }));
