const router = require("express").Router();
const { z } = require("zod");
const Order = require("../orders/order.model");
const razorpay = require("./razorpay");
const env = require("../../../config/env");
const validate = require("../../../middleware/validate");
const { protect, authorize } = require("../../../middleware/auth");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");
const { hmac, safeEqual } = require("../../../utils/crypto");
const markPaid = require("./markPaid");

const params = z.object({ orderId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID") });
const verifySchema = z.object({ params, body: z.object({
  razorpay_order_id: z.string().max(100),
  razorpay_payment_id: z.string().max(100),
  razorpay_signature: z.string().max(200)
}) });

router.use(protect, authorize("customer"));

async function ownPayableOrder(req) {
  const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id });
  if (!order) throw new ApiError(404, "Order not found");
  if (order.paymentMethod !== "online") throw new ApiError(409, "This order does not use online payment");
  return order;
}

router.post("/orders/:orderId/razorpay", validate(z.object({ params })), asyncHandler(async (req, res) => {
  const order = await ownPayableOrder(req);
  if (order.orderStatus !== "pending_payment") throw new ApiError(409, "This order is not awaiting payment");
  const amount = Math.round(order.totalAmount * 100);
  if (!order.gatewayOrderId) {
    const gatewayOrder = await razorpay.createOrder({ amount, currency: order.currency, receipt: order.orderNumber });
    // Only the first concurrent request stores its gateway order id.
    await Order.updateOne({ _id: order._id, gatewayOrderId: "" }, { $set: { gatewayOrderId: gatewayOrder.id } });
    order.gatewayOrderId = (await Order.findById(order._id)).gatewayOrderId;
  }
  res.json({ success: true, data: { keyId: env.RAZORPAY_KEY_ID, gatewayOrderId: order.gatewayOrderId, amount, currency: order.currency } });
}));

router.post("/orders/:orderId/verify", validate(verifySchema), asyncHandler(async (req, res) => {
  if (!razorpay.isConfigured()) throw new ApiError(503, "Online payment is not configured");
  const order = await ownPayableOrder(req);
  const body = req.validated.body;
  const expected = hmac(env.RAZORPAY_KEY_SECRET, `${order.gatewayOrderId}|${body.razorpay_payment_id}`);
  if (!order.gatewayOrderId || body.razorpay_order_id !== order.gatewayOrderId || !safeEqual(body.razorpay_signature, expected)) {
    throw new ApiError(400, "Payment verification failed");
  }
  const payment = await razorpay.fetchPayment(body.razorpay_payment_id);
  if (payment.order_id !== order.gatewayOrderId || payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== order.currency || payment.status !== "captured") {
    throw new ApiError(409, "Payment has not been captured for the full order amount");
  }
  const updated = await markPaid(order.gatewayOrderId, body.razorpay_payment_id);
  res.json({ success: true, message: "Payment verified", data: { order: updated } });
}));

module.exports = router;
