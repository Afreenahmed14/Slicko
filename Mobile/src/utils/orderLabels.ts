import type { OrderStatus, PaymentMethodId, PaymentStatus } from '../types/checkout';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment', placed: 'Order placed', confirmed: 'Confirmed', packed: 'Packed', shipped: 'Shipped',
  delivered: 'Delivered', cancelled: 'Cancelled', preview: 'Preview (no order placed)',
};
export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: 'Pending', processing: 'Processing', paid: 'Paid', failed: 'Failed', cod_pending: 'Pay on delivery', refunded: 'Refunded',
};
export const PAYMENT_METHOD_LABEL: Record<PaymentMethodId, string> = {
  upi: 'UPI', credit_card: 'Credit Card', debit_card: 'Debit Card', net_banking: 'Net Banking', cod: 'Cash on Delivery',
};
