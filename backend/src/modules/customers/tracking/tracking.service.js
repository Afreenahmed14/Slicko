const mongoose = require("mongoose");
const Shipment = require("./shipment.model");
const Order = require("../orders/order.model");
const notify = require("../../notifications/notify");
const ApiError = require("../../../utils/apiError");
const { newTrackingNumber, checkEvent } = require("./tracking.rules");

const LABELS = {
  packed: "packed by seller", picked_up: "picked up", in_transit: "in transit", out_for_delivery: "out for delivery",
  delivery_failed: "delivery attempt failed", delivered: "delivered"
};

// vendor=null remains supported for legacy orders and old shipment records.
function ensureShipment({ order, user, type, returnRequest = null, vendor = null }, session = null) {
  return Shipment.findOneAndUpdate(
    { order, type, returnRequest, vendor },
    { $setOnInsert: { user, trackingNumber: newTrackingNumber() } },
    { upsert: true, new: true, session, setDefaultsOnInsert: true });
}

async function ensureForwardShipments(order, session = null) {
  const vendors = [...new Map(order.items.map(item => [String(item.seller), item.seller])).values()];
  if (!vendors.length) return [];
  const shipments = [];
  for (const vendor of vendors) {
    shipments.push(await ensureShipment({
      order: order._id, user: order.user, type: "forward", vendor
    }, session));
  }
  return shipments;
}

async function recordEvent(trackingNumber, event) {
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const shipment = await Shipment.findOne({ trackingNumber }).session(session);
      if (!shipment) throw new ApiError(404, "Shipment not found");
      if (checkEvent(shipment, event) === "duplicate") { result = { shipment, duplicate: true }; return; }

      const order = await Order.findById(shipment.order).session(session);
      if (!order) throw new ApiError(404, "Order not found");
      if (shipment.type === "forward") {
        if (!["confirmed", "processing", "shipped"].includes(order.orderStatus)) {
          throw new ApiError(409, `Order is ${order.orderStatus}; shipment cannot be updated`);
        }
        if (order.paymentMethod === "online" && order.paymentStatus !== "paid") {
          throw new ApiError(409, "Order payment is not complete");
        }
      }

      shipment.status = event.status;
      shipment.events.push(event);
      await shipment.save({ session });

      if (shipment.type === "forward") {
        // An order is delivered only when every vendor parcel is delivered.
        const allShipments = await Shipment.find({ order: order._id, type: "forward" }).session(session);
        const complete = allShipments.length > 0 && allShipments.every(s => s.status === "delivered");
        const hasMovement = allShipments.some(s => ["picked_up", "in_transit", "out_for_delivery", "delivery_failed", "delivered"].includes(s.status));
        const hasPacked = allShipments.some(s => s.status === "packed");
        if (complete) {
          order.orderStatus = "delivered";
          order.deliveredAt = allShipments.reduce((latest, s) => {
            const delivered = s.events.filter(e => e.status === "delivered").at(-1)?.occurredAt;
            return delivered && (!latest || delivered > latest) ? delivered : latest;
          }, null) || event.occurredAt;
         } else if (hasMovement) {
          order.orderStatus = "shipped";
          order.deliveredAt = null;
        } else if (hasPacked && ["confirmed", "processing"].includes(order.orderStatus)) {
          order.orderStatus = "processing";
          order.deliveredAt = null;
        }
        await order.save({ session });
      }

      const what = shipment.type === "return" ? "Return shipment" : "Shipment";
      await notify({
        user: shipment.user, order: shipment.order, returnRequest: shipment.returnRequest,
        type: "shipment", key: `shipment:${shipment._id}:${event.eventId}`,
        title: `${what} ${LABELS[event.status]}`,
        message: `${what} for order ${order.orderNumber} is ${LABELS[event.status]}${event.location ? ` (${event.location})` : ""}.`
      }, session);
      result = { shipment, duplicate: false };
    });
  } finally { await session.endSession(); }
  return result;
}

module.exports = { ensureShipment, ensureForwardShipments, recordEvent };
