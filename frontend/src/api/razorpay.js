import { payments } from './services';

const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
let loading = null;
function loadScript() {
  if (window.Razorpay) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SCRIPT; s.async = true;
      s.onload = resolve;
      s.onerror = () => { loading = null; reject(new Error('Could not load the payment window. Check your connection and try again.')); };
      document.head.appendChild(s);
    });
  }
  return loading;
}

/**
 * Online-payment flow for an already-created order:
 *   1. POST /payments/orders/:id/razorpay  → keyId, gatewayOrderId, amount, currency
 *   2. open Razorpay Checkout
 *   3. POST /payments/orders/:id/verify    → backend verifies the signature
 * The browser callback is NOT treated as proof of payment — only the verify call result is.
 * Rejects with err.cancelled = true if the shopper closes the window.
 */
export async function payForOrder(order, user) {
  const gw = await payments.createRazorpay(order.id);
  if (!gw?.keyId || !gw?.gatewayOrderId) throw new Error('The payment gateway did not return the details needed to start payment.');
  await loadScript();
  const response = await new Promise((resolve, reject) => {
    const rz = new window.Razorpay({
      key: gw.keyId,
      order_id: gw.gatewayOrderId,
      amount: gw.amount,
      currency: gw.currency || 'INR',
      name: 'SLICKO',
      description: `Order ${order.orderNumber || order.id}`,
      prefill: { name: user?.name || '', email: user?.email || '', contact: user?.phone || '' },
      theme: { color: '#1B1B1B' },
      handler: resolve,
      modal: { ondismiss: () => reject(Object.assign(new Error('Payment was not completed.'), { cancelled: true })) },
    });
    rz.on?.('payment.failed', e => reject(new Error(e?.error?.description || 'Payment failed. Please try again.')));
    rz.open();
  });
  await payments.verify(order.id, response);
}
