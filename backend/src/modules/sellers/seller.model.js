const mongoose = require("mongoose");

const sellerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  storeName: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  contactEmail: { type: String, trim: true, lowercase: true, default: "" },
  contactPhone: { type: String, trim: true, required: true },
  gstNumber: { type: String, trim: true, uppercase: true, default: "" },
  pickupAddress: {
    line1: { type: String, trim: true, required: true, maxlength: 150 },
    line2: { type: String, trim: true, maxlength: 150, default: "" },
    city: { type: String, trim: true, required: true },
    state: { type: String, trim: true, required: true },
    postalCode: { type: String, trim: true, required: true },
    country: { type: String, trim: true, default: "India" }
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "suspended"],
    default: "pending",
    index: true
  },
  rejectionReason: { type: String, trim: true, maxlength: 500, default: "" },
  suspensionReason: { type: String, trim: true, maxlength: 500, default: "" },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model("Seller", sellerSchema);