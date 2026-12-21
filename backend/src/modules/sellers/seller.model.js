const mongoose = require("mongoose");

const sellerProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  storeName: { type: String, required: true, trim: true, maxlength: 120 },
  businessType: { type: String, enum: ["individual", "sole_proprietorship", "partnership", "llp", "private_limited", "other"], default: "individual" },
  contactName: { type: String, required: true, trim: true, maxlength: 120 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  address: {
    line1: { type: String, required: true, trim: true, maxlength: 150 },
    line2: { type: String, trim: true, maxlength: 150, default: "" },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, required: true, trim: true, maxlength: 80 },
    postalCode: { type: String, required: true, trim: true, maxlength: 12 },
    country: { type: String, trim: true, default: "India" }
  },
  gstin: { type: String, trim: true, uppercase: true, default: "", maxlength: 15 },
  pan: { type: String, trim: true, uppercase: true, default: "", maxlength: 10 },
  status: { type: String, enum: ["active", "suspended"], default: "active", index: true }
}, { timestamps: true, versionKey: false });

module.exports = mongoose.models.SellerProfile || mongoose.model("SellerProfile", sellerProfileSchema);
