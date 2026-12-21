const mongoose = require("mongoose");

const STATUSES = ["created", "packed", "picked_up", "in_transit", "out_for_delivery", "delivery_failed", "delivered", "cancelled"];
const eventSchema = new mongoose.Schema({
  eventId: { type: String, required: true },
  status: { type: String, enum: STATUSES, required: true },
  location: { type: String, default: "" },
  note: { type: String, default: "" },
  source: { type: String, enum: ["qr_scan", "courier_webhook"], required: true },
  scannedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  occurredAt: { type: Date, required: true }
}, { _id: false });

const schema = new mongoose.Schema({
  trackingNumber: { type: String, required: true, unique: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  // One customer order can contain products from several vendors and therefore several parcels.
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  type: { type: String, enum: ["forward", "return"], required: true },
  returnRequest: { type: mongoose.Schema.Types.ObjectId, ref: "ReturnRequest", default: null },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  assignedAt: { type: Date, default: null },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  status: { type: String, enum: STATUSES, default: "created" },
  events: { type: [eventSchema], default: [] }
}, { timestamps: true });

schema.index(
  { order:  1, type: 1, returnRequest: 1, vendor: 1 },
  { unique: true, name: "uniq_order_type_return_vendor" }
);
schema.index({ user: 1, createdAt: -1 });
const Shipment = mongoose.model("Shipment", schema);
Shipment.STATUSES = STATUSES;
module.exports = Shipment;
