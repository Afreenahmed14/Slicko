import type { Address, DeliveryInstructions } from './address';
import type { Cart, PriceBreakdown, SellerGroup } from './cart';

export type CheckoutSummary = {
  address: Address;
  sellers: SellerGroup[];
  coupon: Cart['coupon'];
  pricing: PriceBreakdown;
  currency: string;
  /** Backend decides COD eligibility (order value, PIN serviceability, items). */
  codEligible: boolean;
  codUnavailableReason?: string | null;
};

export type CheckoutValidation = {
  valid: boolean;
  issues: { itemId?: string; code: string; message: string }[];
};

export type PaymentMethodId = 'upi' | 'credit_card' | 'debit_card' | 'net_banking' | 'cod';

export type PaymentMethod = {
  id: PaymentMethodId;
  label: string;
  description?: string;
  available: boolean;
  unavailableReason?: string | null;
};

/** Created by the backend; the gateway order/session the SDK needs comes back from initiatePayment. */
export type PaymentSession = {
  orderId: string;
  gateway: 'razorpay' | 'cashfree' | string;
  /** Opaque, gateway-specific payload (order token, key id, amount…). Passed straight to the gateway adapter. */
  gatewayPayload: Record<string, unknown>;
};

export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cod_pending' | 'refunded';

export type PaymentVerification = { orderId: string; paymentStatus: PaymentStatus; orderStatus: OrderStatus; message?: string };

export type OrderStatus = 'pending_payment' | 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'preview';

export type CreateOrderInput = {
  addressId: string;
  paymentMethod: PaymentMethodId;
  couponCode?: string | null;
  deliveryInstructions?: DeliveryInstructions;
  /** Client-generated; the backend must treat repeats as the same order. */
  idempotencyKey: string;
};

export type Order = {
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethodId;
  address: Address;
  sellers: SellerGroup[];
  pricing: PriceBreakdown;
  currency: string;
  estimatedDelivery?: string | null;
  placedAt?: string;
  /** True ONLY for the clearly-labelled development preview. Never set by a real backend. */
  isDevPreview?: boolean;
};

export type OrderStatusInfo = { orderId: string; status: OrderStatus; paymentStatus: PaymentStatus; updatedAt?: string };

export type ApiErrorBody = { success: false; error: { code: string; message: string; fields?: Record<string, string> } };
