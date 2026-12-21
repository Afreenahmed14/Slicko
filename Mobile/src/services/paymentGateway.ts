/**
 * Gateway adapter interface. NO real gateway is bundled: payments are not implemented here.
 *
 * To integrate Razorpay or Cashfree later, implement `PaymentGateway` in its own file
 * (wrapping the gateway's SDK) and register it once at startup:
 *
 *   registerPaymentGateway({ id: 'razorpay', open: async (session) => { ...SDK checkout... } });
 *
 * `session.gatewayPayload` is whatever the backend's /payments/initiate returned. The adapter
 * resolves with the gateway's raw response in `payload`, which is posted to /payments/verify.
 * The UI never inspects gateway payloads and never marks a payment successful by itself —
 * success is ONLY what the backend's verify call reports.
 */
import type { PaymentSession } from '../types/checkout';

export type GatewayResult = {
  status: 'success' | 'cancelled' | 'failed';
  /** Raw gateway response (payment id, signature…), forwarded to verifyPayment. */
  payload?: Record<string, unknown>;
  message?: string;
};

export interface PaymentGateway {
  id: string;
  open(session: PaymentSession): Promise<GatewayResult>;
}

const gateways = new Map<string, PaymentGateway>();
export const registerPaymentGateway = (g: PaymentGateway) => void gateways.set(g.id, g);
export const getPaymentGateway = (id: string): PaymentGateway | undefined => gateways.get(id);
