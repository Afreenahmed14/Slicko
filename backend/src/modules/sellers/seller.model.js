const mongoose = require("mongoose");
const addressSchema = new mongoose.Schema({
  line1: { type: String, trim: true, required: true, maxlength: 150 },
  line2: { type: String, trim: true, maxlength: 150, default: "" },
  city: { type: String, trim: true, required: true },
  state: { type: String, trim: true, required: true },
  postalCode: { type: String, trim: true, required: true },
  country: { type: String, trim: true, default: "India" }
}, { _id: false });
const sellerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  storeName: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  businessType: { type: String, enum: ["individual", "sole_proprietorship", "partnership", "llp", "private_limited", "other"], default: "individual" },
  contactName: { type: String, trim: true, maxlength: 120, default: "" },
  contactEmail: { type: String, trim: true, lowercase: true, default: "" },
  contactPhone: { type: String, trim: true, default: "" },
  phone: { type: String, trim: true, maxlength: 20, default: "" },
  pickupAddress: { type: addressSchema, default: undefined },
  address: { type: addressSchema, default: undefined },
  gstNumber: { type: String, trim: true, uppercase: true, default: "" },
  gstin: { type: String, trim: true, uppercase: true, default: "", maxlength: 15 },
  pan: { type: String, trim: true, uppercase: true, default: "", maxlength: 10 },
  status: { type: String, enum: ["pending", "approved", "rejected", "suspended"], default: "pending", index: true },
  rejectionReason: { type: String, trim: true, maxlength: 500, default: "" },
  suspensionReason: { type: String, trim: true, maxlength: 500, default: "" },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });
module.exports = mongoose.models.Seller || mongoose.model("Seller", sellerSchema);
