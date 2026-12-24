import { cartUi } from '../store/cartUi';
import { cartUnitCount, useCart } from './useCart';

/** Single source of the cart badge number on every screen (Home, Explore, Product Details, Cart). */
export function useCartCount(): number {
  const { cart } = useCart(true);
  const { held } = cartUi.use();
  return Math.max(0, cartUnitCount(cart) - held);
}

export const formatBadge = (n: number) => (n > 99 ? '99+' : String(n));
