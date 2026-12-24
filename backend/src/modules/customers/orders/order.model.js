const mongoose = require("mongoose");
const notify = require("../../notifications/notify");

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "CustomerProduct", default: null },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  productName: { type: String, required: true },
  slug: { type: String, default: "" },
  sku: { type: String, default: "" },
  image: { type: String, default: "" },
  unitPrice: { type: Number, required: true, min: 0 },
  mrp: { type: Number, min: 0, default: 0 },
  quantity: { type: Number, required: true, min: 1 },
  lineTotal: { type: Number, required: true, min: 0 }
}, { _id: true });

const addressSnapshotSchema = new mongoose.Schema({
  label: String, fullName: { type: String, required: true }, phone: { type: String, required: true },
  line1: { type: String, required: true }, line2: String, landmark: String,
  city: { type: String, required: true }, state: { type: String, required: true },
  postalCode: { type: String, required: true }, country: { type: String, default: "India" }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  items: { type: [orderItemSchema], required: true },
  shippingAddress: { type: addressSnapshotSchema, required: true },
  deliveryInstructions: {
    presets: { type: [String], enum: ["call_before", "leave_at_door", "security_reception"], default: [] },
    custom: { type: String, maxlength: 300, default: "" }
  },
  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: "INR" },
  paymentMethod: { type: String, enum: ["cod", "online"], required: true },
  paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded", "partially_refunded"], default: "pending" },
  paymentReference: { type: String, default: "" },
  gatewayOrderId: { type: String, default: "" },
  clientRequestId: { type: String },
  orderStatus: { type: String, enum: ["pending_payment", "confirmed", "processing", "shipped", "delivered", "cancelled"], default: "confirmed" },
  deliveredAt: { type: Date, default: null },
  cancelledAt: { type: Date, default: null },
  cancellationReason: { type: String, default: "" }
}, { timestamps: true, versionKey: false });

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ gatewayOrderId: 1 });
orderSchema.index({ user: 1, clientRequestId: 1 }, { unique: true, partialFilterExpression: { clientRequestId: { $type: "string" } } });

// Customer notifications hang off the model, so every writer (customer, webhook, admin) triggers them.
orderSchema.pre("save", function () {
  this.$locals.statusChanged = this.isNew || this.isModified("orderStatus");
  this.$locals.paymentChanged = !this.isNew && this.isModified("paymentStatus");
});
orderSchema.post("save", async function () {
  const base = { user: this.user, order: this._id };
  if (this.$locals.statusChanged) {
    await notify({ ...base, type: "order", key: `order:${this._id}:${this.orderStatus}`, title: "Order update",
      message: `Order ${this.orderNumber} is ${this.orderStatus.replace(/_/g, " ")}.` }, this.$session());
  }
  if (this.$locals.paymentChanged) {
    await notify({ ...base, type: "payment", key: `payment:${this._id}:${this.paymentStatus}`, title: "Payment update",
      message: `Payment for order ${this.orderNumber}: ${this.paymentStatus.replace(/_/g, " ")}.` }, this.$session());
  }
});
module.exports = mongoose.model("Order", orderSchema);
