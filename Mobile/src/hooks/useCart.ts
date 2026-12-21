
import * as React from 'react';

import { createStore } from '../store/createStore';
import * as cartService from '../services/cart';
import * as couponService from '../services/coupon';
import { ApiError } from '../services/apiClient';
import { errorMessage } from '../services/commerce/http';
import type { AddToCartInput, Cart, CartItem } from '../types/cart';

type State = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  cart: Cart | null;
  error: ApiError | null;
  pending: Record<string, true>;
  actionError: string | null;
  loadedAt: number;
};

const store = createStore<State>({
  status: 'idle',
  cart: null,
  error: null,
  pending: {},
  actionError: null,
  loadedAt: 0,
});

const toApiError = (e: unknown) =>
  e instanceof ApiError ? e : new ApiError('NETWORK', 'Failed');

/**
 * Normalize incomplete backend cart responses.
 */
function normalizeCart(value: Cart | null | undefined): Cart | null {
  if (!value || typeof value !== 'object') return null;

  const sellers = Array.isArray(value.sellers)
    ? value.sellers.map((seller) => ({
        ...seller,
        items: Array.isArray(seller?.items) ? seller.items : [],
      }))
    : [];

  const savedForLater = Array.isArray(value.savedForLater)
    ? value.savedForLater
    : [];

  const calculatedCount = sellers.reduce(
    (total, seller) =>
      total +
      seller.items.reduce(
        (sum, item) =>
          sum + Math.max(0, Number(item?.quantity) || 0),
        0,
      ),
    0,
  );

  const backendCount = Number(value.itemCount);

  return {
    ...value,
    sellers,
    savedForLater,
    itemCount: Number.isFinite(backendCount)
      ? Math.max(0, backendCount)
      : calculatedCount,
    coupon: value.coupon ?? null,
    pricing: value.pricing ?? null,
  };
}

/**
 * Load cart from backend.
 */
async function load() {
  const { cart } = store.get();

  store.set({
    status: cart ? 'ready' : 'loading',
    error: null,
  });

  try {
    const response = await cartService.getCart();

    store.set({
      status: 'ready',
      cart: normalizeCart(response),
      error: null,
      loadedAt: Date.now(),
    });
  } catch (e) {
    store.set({
      status: cart ? 'ready' : 'error',
      error: toApiError(e),
      actionError: cart ? errorMessage(e) : null,
    });
  }
}

/**
 * Run one mutation at a time per key.
 */
async function mutate(
  key: string,
  fn: () => Promise<Cart>,
): Promise<boolean> {
  if (store.get().pending[key]) return false;

  store.set((s) => ({
    pending: {
      ...s.pending,
      [key]: true,
    },
    actionError: null,
  }));

  try {
    const response = await fn();

    store.set({
      cart: normalizeCart(response),
      status: 'ready',
      error: null,
      loadedAt: Date.now(),
    });

    return true;
  } catch (e) {
    store.set({
      actionError: errorMessage(e),
    });

    return false;
  } finally {
    store.set((s) => {
      const { [key]: _done, ...rest } = s.pending;
      return { pending: rest };
    });
  }
}

/**
 * Non-reactive cart state.
 */
export const getCartState = () => store.get();

/**
 * Total number of units in cart.
 */
export const cartUnitCount = (cart: Cart | null): number => {
  if (!cart) return 0;

  if (
    typeof cart.itemCount === 'number' &&
    Number.isFinite(cart.itemCount)
  ) {
    return Math.max(0, cart.itemCount);
  }

  const sellers = Array.isArray(cart.sellers)
    ? cart.sellers
    : [];

  return sellers.reduce((total, seller) => {
    const items = Array.isArray(seller?.items)
      ? seller.items
      : [];

    return (
      total +
      items.reduce(
        (sum, item) =>
          sum + Math.max(0, Number(item?.quantity) || 0),
        0,
      )
    );
  }, 0);
};

export type CouponFeedback = {
  ok: boolean;
  message: string;
};

const STALE_MS = 30000;

/**
 * Cart actions.
 */
export const cartActions = {
  load,

  isStale: () => {
    const s = store.get();

    return (
      !s.cart ||
      s.status === 'error' ||
      Date.now() - s.loadedAt > STALE_MS
    );
  },

  add: (input: AddToCartInput) =>
    mutate(
      `add:${input.productId}`,
      () => cartService.addToCart(input),
    ),

  setQuantity: (item: CartItem, quantity: number) =>
    mutate(
      item.id,
      () => cartService.updateCartItem(item.id, quantity),
    ),

  remove: (item: CartItem) =>
    mutate(
      item.id,
      () => cartService.removeCartItem(item.id),
    ),

  saveForLater: (item: CartItem) =>
    mutate(
      item.id,
      () => cartService.saveForLater(item.id),
    ),

  moveToCart: (item: CartItem) =>
    mutate(
      item.id,
      () => cartService.moveToCart(item.id),
    ),

  clear: () =>
    mutate('clear', cartService.clearCart),

  async applyCoupon(code: string): Promise<CouponFeedback> {
    if (store.get().pending.coupon) {
      return {
        ok: false,
        message: 'Please wait…',
      };
    }

    store.set((s) => ({
      pending: {
        ...s.pending,
        coupon: true,
      },
    }));

    try {
      const response = await couponService.applyCoupon(code);

      store.set({
        cart: normalizeCart(response.cart),
        status: 'ready',
        loadedAt: Date.now(),
      });

      return {
        ok: true,
        message:
          response.message ??
          `${code.toUpperCase()} applied`,
      };
    } catch (e) {
      return {
        ok: false,
        message: errorMessage(e),
      };
    } finally {
      store.set((s) => {
        const { coupon: _coupon, ...rest } = s.pending;
        return { pending: rest };
      });
    }
  },

  removeCoupon: () =>
    mutate(
      'coupon',
      async () => (await couponService.removeCoupon()).cart,
    ),

  dismissError: () =>
    store.set({ actionError: null }),
};

/**
 * Shared reactive cart hook.
 */
export function useCart(autoLoad = true) {
  const s = store.use();

  const autoLoadCartEffect = () => {
    console.log('[SLICKO CART DEBUG]', {
      effectType: typeof autoLoadCartEffect,
      useEffectType: typeof React.useEffect,
      autoLoad,
      status: store.get().status,
    });

    if (
      autoLoad &&
      store.get().status === 'idle'
    ) {
      void load();
    }
  };

  console.log('[SLICKO HOOK DEBUG]', {
    effectType: typeof autoLoadCartEffect,
    useEffectType: typeof React.useEffect,
  });

  React.useEffect(autoLoadCartEffect, [autoLoad]);

  return {
    ...s,
    ...cartActions,
    isPending: (key: string) => !!s.pending?.[key],
    retry: load,
  };
}
