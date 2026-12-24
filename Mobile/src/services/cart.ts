import { ENDPOINTS, buildPath } from '../config/endpoints';
import * as dev from '../data/checkoutDevMock';
import type { AddToCartInput, Cart } from '../types/cart';
import { commerceRequest, isDevMock, singleFlight } from './commerce/http';

type CartEnvelope = Cart | { cart: Cart };

// The Express API wraps the cart as { success: true, data: { cart } }.
// commerceRequest unwraps the outer envelope; this unwraps the cart resource.
const unwrapCart = (payload: CartEnvelope): Cart =>
  payload && typeof payload === 'object' && 'cart' in payload
    ? payload.cart
    : payload as Cart;

const requestCart = async (path: string, options: Parameters<typeof commerceRequest>[1] = {}) =>
  unwrapCart(await commerceRequest<CartEnvelope>(path, options));

/** GET /cart → normalized Cart. */
export const getCart = (signal?: AbortSignal): Promise<Cart> =>
  isDevMock() ? dev.devGetCart() : singleFlight('cart:get', () => requestCart(ENDPOINTS.cart.get, { signal }));

/** POST /cart/items → Cart. Display snapshot is development-mock only. */
export const addToCart = (input: AddToCartInput): Promise<Cart> => {
  if (isDevMock()) return dev.devAddToCart(input);
  const { snapshot: _snapshot, ...body } = input;
  return requestCart(ENDPOINTS.cart.addItem, { method: 'POST', body });
};

/** Cart line IDs are product IDs in the current backend cart model. */
export const updateCartItem = (itemId: string, quantity: number): Promise<Cart> =>
  isDevMock()
    ? dev.devUpdateItem(itemId, quantity)
    : singleFlight(`cart:update:${itemId}:${quantity}`, () =>
        requestCart(buildPath(ENDPOINTS.cart.updateItem, { productId: itemId }), { method: 'PATCH', body: { quantity } }));

export const removeCartItem = (itemId: string): Promise<Cart> =>
  isDevMock()
    ? dev.devRemoveItem(itemId)
    : singleFlight(`cart:remove:${itemId}`, () =>
        requestCart(buildPath(ENDPOINTS.cart.removeItem, { productId: itemId }), { method: 'DELETE' }));

export const clearCart = (): Promise<Cart> =>
  isDevMock() ? dev.devClearCart() : singleFlight('cart:clear', () => requestCart(ENDPOINTS.cart.clear, { method: 'DELETE' }));

export const saveForLater = (itemId: string): Promise<Cart> =>
  isDevMock()
    ? dev.devSaveForLater(itemId)
    : singleFlight(`cart:save:${itemId}`, () =>
        requestCart(buildPath(ENDPOINTS.cart.saveForLater, { productId: itemId }), { method: 'POST' }));

export const moveToCart = (itemId: string): Promise<Cart> =>
  isDevMock()
    ? dev.devMoveToCart(itemId)
    : singleFlight(`cart:move:${itemId}`, () =>
        requestCart(buildPath(ENDPOINTS.cart.moveToCart, { productId: itemId }), { method: 'POST' }));
