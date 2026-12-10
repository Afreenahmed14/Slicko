const mongoose = require("mongoose");

const variantSchema = new mongoose.Schema({
  sku: { type: String, required: true, trim: true, uppercase: true, maxlength: 60 },
  size: { type: String, trim: true, maxlength: 30, default: "" },
  color: { type: String, trim: true, maxlength: 30, default: "" },
  mrp: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 }
});

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true, trim: true },
  alt: { type: String, trim: true, maxlength: 150, default: "" }
}, { _id: false });

const productSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "Seller", required: true, index: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 150 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  brand: { type: String, trim: true, maxlength: 80, default: "" },
  description: { type: String, trim: true, maxlength: 5000, default: "" },
  images: { type: [imageSchema], default: [] },
  variants: {
    type: [variantSchema],
    validate: { validator: v => v.length > 0, message: "A product needs at least one variant" }
  },
  status: { type: String, enum: ["draft", "active", "blocked"], default: "draft", index: true },
  blockReason: { type: String, trim: true, maxlength: 500, default: "" }
}, { timestamps: true, versionKey: false });

productSchema.index({ name: "text", brand: "text" });

module.exports = mongoose.model("Product", productSchema);