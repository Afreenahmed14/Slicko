const mongoose = require("mongoose");
const notify = require("../../notifications/notify");
const returnItemSchema = new mongoose.Schema({
  orderItem: { type: mongoose.Schema.Types.ObjectId, required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerProduct", default: null },
  productName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 }
}, { _id: false });
const returnSchema = new mongoose.Schema({
  returnNumber: { type: String, required: true, unique: true, index: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  items: { type: [returnItemSchema], required: true },
  reason: { type: String, required: true, maxlength: 1000 },
  customerNote: { type: String, default: "", maxlength: 1000 },
  status: { type: String, enum: ["requested", "approved", "rejected", "pickup_scheduled", "received", "refund_initiated", "refunded", "closed"], default: "requested" },
  refundAmount: { type: Number, min: 0, default: 0 },
  refundReference: { type: String, default: "" },
  adminNote: { type: String, default: "" },
  reviewedAt: Date,
  receivedAt: Date,
  refundedAt: Date
}, { timestamps: true, versionKey: false });
returnSchema.index({ user: 1, createdAt: -1 });
returnSchema.pre("save", function () {
  this.$locals.statusChanged = this.isNew || this.isModified("status");
});
returnSchema.post("save", async function () {
  if (!this.$locals.statusChanged) return;
  const type = this.status.startsWith("refund") ? "refund" : "return";
  await notify({ user: this.user, order: this.order, returnRequest: this._id, type, key: `return:${this._id}:${this.status}`,
    title: type === "refund" ? "Refund update" : "Return update",
    message: `Return ${this.returnNumber}: ${this.status.replace(/_/g, " ")}.` }, this.$session());
});
module.exports = mongoose.model("ReturnRequest", returnSchema);
