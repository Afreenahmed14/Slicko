const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["order", "payment", "shipment", "return", "refund"], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
  returnRequest: { type: mongoose.Schema.Types.ObjectId, ref: "ReturnRequest", default: null },
  key: { type: String, required: true },
  readAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });

schema.index({ user: 1, key: 1 }, { unique: true });
schema.index({ user: 1, createdAt: -1 });
module.exports = mongoose.model("Notification", schema);
