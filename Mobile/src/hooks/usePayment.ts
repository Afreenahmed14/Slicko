import { useCallback, useRef, useState } from 'react';

import { errorMessage } from '../services/commerce/http';
import { createOrder } from '../services/orders';
import { initiatePayment, verifyPayment } from '../services/payment';
import { getPaymentGateway } from '../services/paymentGateway';
import { checkoutSession, instructionsOf } from './useCheckout';
import type { PaymentMethodId } from '../types/checkout';

export type PayPhase = 'idle' | 'creating_order' | 'initiating' | 'awaiting_gateway' | 'verifying' | 'success' | 'failed';

const newKey = () => `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * Payment state machine. It never fabricates success: `success` is reached only when
 * the backend (createOrder for COD, verifyPayment for online methods) says so.
 *
 *   createOrder → (COD? done) → initiatePayment → gateway.open → verifyPayment
 *
 * Retry resumes from the failed step; an already-created order is reused (same orderId and
 * Idempotency-Key), so a retry can never create a second order.
 */
export function usePayment() {
  const [phase, setPhase] = useState<PayPhase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const running = useRef(false);

  const pay = useCallback(async (method: PaymentMethodId, couponCode?: string | null): Promise<string | null> => {
    if (running.current) return null; // duplicate-tap guard
    running.current = true;
    setError(null);
    try {
      const s = checkoutSession.get();
      if (!s.addressId) throw new Error('Select a delivery address first.');

      let id = s.orderId;
      if (!id) {
        setPhase('creating_order');
        const key = s.idempotencyKey ?? newKey();
        checkoutSession.set({ idempotencyKey: key });
        const order = await createOrder({ addressId: s.addressId, paymentMethod: method, couponCode, deliveryInstructions: instructionsOf(s), idempotencyKey: key });
        id = order.orderId;
        checkoutSession.set({ orderId: id });
        setOrderId(id);
        setPaymentStatus(order.paymentStatus);
        if (method === 'cod') {
          setPhase('success');
          return id;
        }
      }

      setPhase('initiating');
      const session = await initiatePayment(id, method);
      const gateway = getPaymentGateway(session.gateway);
      if (!gateway) throw new Error(`No payment gateway adapter is registered for “${session.gateway}”.`);

      setPhase('awaiting_gateway');
      const result = await gateway.open(session);
      if (result.status === 'cancelled') throw new Error('Payment was cancelled. You can try again.');
      if (result.status === 'failed') throw new Error(result.message ?? 'The payment failed. You can try again.');

      setPhase('verifying');
      const v = await verifyPayment(id, result.payload ?? {});
      setPaymentStatus(v.paymentStatus);
      if (v.paymentStatus === 'paid' || v.paymentStatus === 'cod_pending') {
        setPhase('success');
        return id;
      }
      throw new Error(v.message ?? 'We couldn’t confirm your payment. If money was debited it will be refunded.');
    } catch (e) {
      setPhase('failed');
      setError(e instanceof Error && !('code' in e) ? e.message : errorMessage(e));
      return null;
    } finally {
      running.current = false;
    }
  }, []);

  const reset = useCallback(() => {
    setPhase('idle');
    setError(null);
  }, []);

  return { phase, error, paymentStatus, orderId, pay, reset, busy: phase === 'creating_order' || phase === 'initiating' || phase === 'awaiting_gateway' || phase === 'verifying' };
}
