const mongoose = require("mongoose");
const addressSchema = new mongoose.Schema({
  label: { type: String, trim: true, maxlength: 40, default: "Home" },
  fullName: { type: String, trim: true, required: true, maxlength: 100 },
  phone: { type: String, trim: true, required: true },
  line1: { type: String, trim: true, required: true, maxlength: 150 },
  line2: { type: String, trim: true, maxlength: 150, default: "" },
  landmark: { type: String, trim: true, maxlength: 100, default: "" },
  city: { type: String, trim: true, required: true },
  state: { type: String, trim: true, required: true },
  postalCode: { type: String, trim: true, required: true },
  country: { type: String, trim: true, default: "India" },
  isDefault: { type: Boolean, default: false }
}, { timestamps: true });

const refreshSessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true },
  tokenHash: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  userAgent: { type: String, default: "" }
}, { _id: false });

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true, maxlength: 60 },
  lastName: { type: String, trim: true, maxlength: 60, default: "" },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  phone: { type: String, trim: true, default: "" },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["customer", "seller", "admin", "delivery", "support"], default: "customer", index: true },
  isActive: { type: Boolean, default: true },
  isEmailVerified: { type: Boolean, default: false },
  tokenVersion: { type: Number, default: 0 },
  passwordResetTokenHash: { type: String, select: false },
  passwordResetExpiresAt: { type: Date, select: false },
  addresses: { type: [addressSchema], default: [] },
  refreshSessions: { type: [refreshSessionSchema], default: [], select: false }
}, { timestamps: true, versionKey: false });

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.refreshSessions;
    delete ret.tokenVersion;
    delete ret.passwordResetTokenHash;
    delete ret.passwordResetExpiresAt;
    return ret;
  }
});
module.exports = mongoose.model("User", userSchema);
