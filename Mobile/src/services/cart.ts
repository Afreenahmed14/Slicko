import { ENDPOINTS, buildPath } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { AddToCartInput, Cart } from '../types/cart';
import { commerceRequest, isDevMock, singleFlight } from './commerce/http';

/** GET /cart → Cart (backend-calculated pricing). */
export const getCart = (signal?: AbortSignal): Promise<Cart> =>
  isDevMock() ? dev.devGetCart() : singleFlight('cart:get', () => commerceRequest<Cart>(ENDPOINTS.cart.get, { signal }));

/** POST /cart/items → Cart. `snapshot` is dev-mock only and is never sent. */
export const addToCart = (input: AddToCartInput): Promise<Cart> => {
  if (isDevMock()) return dev.devAddToCart(input);
  const { snapshot: _snapshot, ...body } = input;
  return commerceRequest<Cart>(ENDPOINTS.cart.addItem, { method: 'POST', body });
};

/** PATCH /cart/items/:itemId { quantity } → Cart */
export const updateCartItem = (itemId: string, quantity: number): Promise<Cart> =>
  isDevMock()
    ? dev.devUpdateItem(itemId, quantity)
    : singleFlight(`cart:update:${itemId}:${quantity}`, () =>
        commerceRequest<Cart>(buildPath(ENDPOINTS.cart.updateItem, { itemId }), { method: 'PATCH', body: { quantity } }));

/** DELETE /cart/items/:itemId → Cart */
export const removeCartItem = (itemId: string): Promise<Cart> =>
  isDevMock()
    ? dev.devRemoveItem(itemId)
    : singleFlight(`cart:remove:${itemId}`, () => commerceRequest<Cart>(buildPath(ENDPOINTS.cart.removeItem, { itemId }), { method: 'DELETE' }));

/** DELETE /cart → Cart (empty) */
export const clearCart = (): Promise<Cart> =>
  isDevMock() ? dev.devClearCart() : singleFlight('cart:clear', () => commerceRequest<Cart>(ENDPOINTS.cart.clear, { method: 'DELETE' }));

/** POST /cart/items/:itemId/save-for-later → Cart */
export const saveForLater = (itemId: string): Promise<Cart> =>
  isDevMock()
    ? dev.devSaveForLater(itemId)
    : singleFlight(`cart:save:${itemId}`, () => commerceRequest<Cart>(buildPath(ENDPOINTS.cart.saveForLater, { itemId }), { method: 'POST' }));

/** POST /cart/saved/:itemId/move-to-cart → Cart (counterpart of saveForLater) */
export const moveToCart = (itemId: string): Promise<Cart> =>
  isDevMock()
    ? dev.devMoveToCart(itemId)
    : singleFlight(`cart:move:${itemId}`, () => commerceRequest<Cart>(buildPath(ENDPOINTS.cart.moveToCart, { itemId }), { method: 'POST' }));
