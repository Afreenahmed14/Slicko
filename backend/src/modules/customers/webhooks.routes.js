const router = require("express").Router();
const express = require("express");
const { z } = require("zod");
const env = require("../../config/env");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const { hmac, safeEqual } = require("../../utils/crypto");
const markPaid = require("./payments/markPaid");
const Order = require("./orders/order.model");
const { checkpoint } = require("./tracking/tracking.routes");
const { recordEvent } = require("./tracking/tracking.service");

router.use(express.raw({ type: "application/json", limit: "200kb" }));

const parse = req => {
  try { return JSON.parse(req.body.toString("utf8")); }
  catch { throw new ApiError(400, "Invalid JSON"); }
};

router.post("/razorpay", asyncHandler(async (req, res) => {
  if (!env.RAZORPAY_WEBHOOK_SECRET) throw new ApiError(503, "Payment webhook is not configured");
  if (!Buffer.isBuffer(req.body) || !safeEqual(req.get("x-razorpay-signature"), hmac(env.RAZORPAY_WEBHOOK_SECRET, req.body))) {
    throw new ApiError(401, "Invalid webhook signature");
  }
  const event = parse(req);
  const payment = event.payload?.payment?.entity;
  if (event.event === "payment.captured" && payment?.order_id) {
    const order = await Order.findOne({ gatewayOrderId: String(payment.order_id) });
    if (order && payment.amount === Math.round(order.totalAmount * 100) && payment.currency === order.currency) {
      await markPaid(order.gatewayOrderId, String(payment.id));
    }
  }
  res.json({ success: true });
}));

// Generic signed contract; a real courier needs an adapter that maps its payload and signature to this.
const courierSchema = z.object({
  ...checkpoint,
  location: z.string().trim().max(120).default(""),
  trackingNumber: z.string().trim().min(5).max(50),
  occurredAt: z.coerce.date()
});

router.post("/courier", asyncHandler(async (req, res) => {
  if (!env.COURIER_WEBHOOK_SECRET) throw new ApiError(503, "Courier webhook is not configured");
  const timestamp = req.get("x-slicko-timestamp");
  const fresh = Math.abs(Date.now() / 1000 - Number(timestamp)) <= 300;
  if (!fresh || !Buffer.isBuffer(req.body) ||
      !safeEqual(req.get("x-slicko-signature"), hmac(env.COURIER_WEBHOOK_SECRET, `${timestamp}.${req.body}`))) {
    throw new ApiError(401, "Invalid webhook signature");
  }
  const result = courierSchema.safeParse(parse(req));
  if (!result.success) throw new ApiError(400, "Validation failed", result.error.flatten());
  const { trackingNumber, eventId, ...event } = result.data;
  const { duplicate } = await recordEvent(trackingNumber, { ...event, eventId: `courier:${eventId}`, source: "courier_webhook" });
  res.json({ success: true, data: { duplicate } });
}));

module.exports = router;
