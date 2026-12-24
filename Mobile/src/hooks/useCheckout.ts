import { useCallback, useEffect, useState } from 'react';

import * as checkoutService from '../services/checkout';
import { ApiError } from '../services/apiClient';
import { createStore } from '../store/createStore';
import type { DeliveryInstructionPreset, DeliveryInstructions } from '../types/address';
import type { CheckoutSummary, PaymentMethodId } from '../types/checkout';

/** In-memory checkout session (address, instructions, chosen payment method, in-progress order). */
type Session = {
  addressId: string | null;
  presets: DeliveryInstructionPreset[];
  customInstruction: string;
  paymentMethod: PaymentMethodId | null;
  /** Set once an order exists for this attempt, so retries resume it instead of creating a duplicate. */
  orderId: string | null;
  idempotencyKey: string | null;
};
const initial: Session = { addressId: null, presets: [], customInstruction: '', paymentMethod: null, orderId: null, idempotencyKey: null };
export const checkoutSession = createStore<Session>(initial);

export const checkoutActions = {
  selectAddress: (addressId: string) => checkoutSession.set({ addressId, orderId: null, idempotencyKey: null }),
  togglePreset: (p: DeliveryInstructionPreset) =>
    checkoutSession.set((s) => ({ presets: s.presets.includes(p) ? s.presets.filter((x) => x !== p) : [...s.presets, p] })),
  setCustomInstruction: (customInstruction: string) => checkoutSession.set({ customInstruction }),
  selectPayment: (paymentMethod: PaymentMethodId) => checkoutSession.set({ paymentMethod }),
  clearPayment: () => checkoutSession.set({ paymentMethod: null }),
  reset: () => checkoutSession.set(initial),
};

export const instructionsOf = (s: Session): DeliveryInstructions | undefined =>
  s.presets.length || s.customInstruction.trim() ? { presets: s.presets, custom: s.customInstruction.trim() || undefined } : undefined;

type Load = { status: 'idle' | 'loading' | 'ready' | 'error'; summary: CheckoutSummary | null; error: ApiError | null };

/** Session + the backend checkout summary for the selected address. */
export function useCheckout({ loadSummary = false }: { loadSummary?: boolean } = {}) {
  const session = checkoutSession.use();
  const [load, setLoad] = useState<Load>({ status: 'idle', summary: null, error: null });
  const instructions = instructionsOf(session);

  const fetchSummary = useCallback(async () => {
    const { addressId } = checkoutSession.get();
    if (!addressId) return;
    setLoad((l) => ({ ...l, status: 'loading', error: null }));
    try {
      const summary = await checkoutService.getCheckoutSummary({ addressId, deliveryInstructions: instructionsOf(checkoutSession.get()) });
      setLoad({ status: 'ready', summary, error: null });
    } catch (e) {
      setLoad((l) => ({ ...l, status: 'error', error: e instanceof ApiError ? e : new ApiError('NETWORK', 'Failed') }));
    }
  }, []);

  useEffect(() => {
    if (loadSummary && session.addressId) fetchSummary();
  }, [loadSummary, session.addressId, fetchSummary]);

  return { session, instructions, ...load, retry: fetchSummary, ...checkoutActions };
}
