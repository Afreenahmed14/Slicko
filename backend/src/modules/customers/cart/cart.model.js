const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "CustomerProduct",
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    validate: { validator: Number.isInteger, message: "Quantity must be a whole number" }
  }
}, { _id: false });

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
    index: true
  },
  items: { type: [cartItemSchema], default: [] },
  // Saved-for-later is persisted separately and is not included in cart totals.
  savedItems: { type: [cartItemSchema], default: [] }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.models.Cart || mongoose.model("Cart", cartSchema);
