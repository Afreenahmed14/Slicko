const mongoose = require("mongoose");
const Order = require("../orders/order.model");

// Idempotent. Runs in a transaction so it cannot overwrite a concurrent cancellation.
// A cancelled order that gets captured stays cancelled and is recorded as paid so it can be refunded.
module.exports = async function markPaid(gatewayOrderId, paymentId) {
  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      order = await Order.findOne({ gatewayOrderId }).session(session);
      if (!order || ["paid", "refunded", "partially_refunded"].includes(order.paymentStatus)) return;
      order.paymentStatus = "paid";
      order.paymentReference = paymentId;
      if (order.orderStatus === "pending_payment") order.orderStatus = "confirmed";
      await order.save({ session });
    });
  } finally { await session.endSession(); }
  return order;
};
