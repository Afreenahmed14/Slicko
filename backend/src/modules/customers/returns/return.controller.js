const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("../orders/order.model");
const ReturnRequest = require("./return.model");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");

const RETURN_WINDOW_DAYS = 7;
const policy = asyncHandler(async (_req, res) => res.json({
  success: true,
  data: {
    returnWindowDays: RETURN_WINDOW_DAYS,
    eligibility: "Return requests must be submitted within 7 calendar days after delivery. The order must be delivered and the requested quantity must not exceed the purchased quantity.",
    inspection: "Approved returns are subject to item receipt and inspection. Refund processing begins after the return is received and accepted.",
    refundTimeline: "After refund initiation, bank or payment-provider posting time may vary. The customer should allow 5–7 business days for the refund to reflect.",
    refundMethod: "Refunds are issued to the original payment method where supported. COD refunds require a separately verified refund method and manual review.",
    exclusions: "Product-specific non-returnable exclusions are not yet configured in this backend. Do not publish exclusions until they are approved and implemented."
  }
}));

function deliveryProblem(order) {
  if (order.orderStatus !== "delivered" || !order.deliveredAt) return "Only delivered orders can be returned";
  const ageDays = (Date.now() - new Date(order.deliveredAt).getTime()) / 86400000;
  if (ageDays > RETURN_WINDOW_DAYS) return `Return window of ${RETURN_WINDOW_DAYS} days has expired`;
  return "";
}

// Quantity still returnable per order item: rejected requests, and closed ones never refunded, do not count.
function remainingItems(order, previous) {
  const used = new Map();
  for (const ret of previous) {
    if (ret.status === "rejected" || (ret.status === "closed" && !ret.refundedAt)) continue;
    for (const item of ret.items) used.set(String(item.orderItem), (used.get(String(item.orderItem)) || 0) + item.quantity);
  }
  return order.items.map(item => ({
    orderItemId: item._id, productName: item.productName,
    returnableQuantity: Math.max(0, item.quantity - (used.get(String(item._id)) || 0))
  }));
}

const isActiveReturn = ret => !["rejected", "refunded", "closed"].includes(ret.status);

const eligibility = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.validated.params.orderId, user: req.user._id });
  if (!order) throw new ApiError(404, "Order not found");
  const previous = await ReturnRequest.find({ order: order._id, user: req.user._id });
  const items = remainingItems(order, previous);
  let reason = deliveryProblem(order);
  if (!reason && previous.some(isActiveReturn)) reason = "An active return request already exists for this order";
  if (!reason && !items.some(i => i.returnableQuantity > 0)) reason = "All items in this order have already been returned";
  const returnBy = order.deliveredAt ? new Date(order.deliveredAt.getTime() + RETURN_WINDOW_DAYS * 86400000) : null;
  res.json({ success: true, data: { eligible: !reason, reason, returnBy, items } });
});

const create = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  let ret;
  try {
    await session.withTransaction(async () => {
      // Writing to the order first serialises concurrent return requests for it.
      const order = await Order.findOneAndUpdate(
        { _id: req.validated.params.orderId, user: req.user._id },
        { $set: { updatedAt: new Date() } }, { new: true, session });
      if (!order) throw new ApiError(404, "Order not found");
      const problem = deliveryProblem(order);
      if (problem) throw new ApiError(409, problem);
      const previous = await ReturnRequest.find({ order: order._id, user: req.user._id }).session(session);
      if (previous.some(isActiveReturn)) throw new ApiError(409, "An active return request already exists for this order");

      const remaining = new Map(remainingItems(order, previous).map(i => [String(i.orderItemId), i.returnableQuantity]));
      const selected = [];
      let total = 0;
      for (const requested of req.validated.body.items) {
        const item = order.items.id(requested.orderItemId);
        const left = remaining.get(String(requested.orderItemId)) || 0;
        if (!item || requested.quantity > left) throw new ApiError(400, "Return quantity is invalid for one or more items");
        remaining.set(String(item._id), left - requested.quantity);
        selected.push({ orderItem: item._id, product: item.product, productName: item.productName, quantity: requested.quantity });
        total += item.unitPrice * requested.quantity;
      }
      [ret] = await ReturnRequest.create([{
        returnNumber: `SLR-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
        order: order._id, user: req.user._id, items: selected,
        reason: req.validated.body.reason, customerNote: req.validated.body.customerNote,
        refundAmount: Number(total.toFixed(2))
      }], { session });
    });
  } finally { await session.endSession(); }
  res.status(201).json({ success: true, message: "Return request submitted for review", data: { returnRequest: ret } });
});

const getMyReturn = asyncHandler(async (req, res) => {
  const returnRequest = await ReturnRequest.findOne({ _id: req.validated.params.returnId, user: req.user._id });
  if (!returnRequest) throw new ApiError(404, "Return request not found");
  res.json({ success: true, data: { returnRequest } });
});

const myReturns = asyncHandler(async (req, res) => {
  const returns = await ReturnRequest.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: { returns } });
});

const review = asyncHandler(async (req, res) => {
  const ret = await ReturnRequest.findById(req.validated.params.returnId);
  if (!ret) throw new ApiError(404, "Return request not found");
  if (ret.status !== "requested") throw new ApiError(409, "Return request has already been reviewed");
  ret.status = req.validated.body.decision === "approve" ? "approved" : "rejected";
  ret.adminNote = req.validated.body.adminNote;
  ret.reviewedAt = new Date();
  await ret.save();
  res.json({ success: true, message: `Return ${ret.status}`, data: { returnRequest: ret } });
});

const markReceived = asyncHandler(async (req, res) => {
  const ret = await ReturnRequest.findById(req.validated.params.returnId);
  if (!ret) throw new ApiError(404, "Return request not found");
  if (!["approved", "pickup_scheduled"].includes(ret.status)) throw new ApiError(409, "Return must be approved before receipt can be recorded");
  ret.status = "received";
  ret.receivedAt = new Date();
  await ret.save();
  res.json({ success: true, message: "Returned items marked as received; refund can now be initiated", data: { returnRequest: ret } });
});

const updateRefund = asyncHandler(async (req, res) => {
  const ret = await ReturnRequest.findById(req.validated.params.returnId);
  if (!ret) throw new ApiError(404, "Return request not found");
  if (!["received", "refund_initiated"].includes(ret.status)) throw new ApiError(409, "Return must be received before refund processing");
  const { status, refundAmount, refundReference } = req.validated.body;
  if (refundAmount > ret.refundAmount) throw new ApiError(400, "Refund cannot exceed the eligible item amount");
  ret.status = status;
  ret.refundAmount = refundAmount;
  ret.refundReference = refundReference;
  if (status === "refunded") ret.refundedAt = new Date();
  await ret.save();
  res.json({ success: true, message: "Refund status updated", data: { returnRequest: ret } });
});

module.exports = { eligibility, getMyReturn, policy, create, myReturns, review, markReceived, updateRefund };
