const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true, trim: true },
  publicId: { type: String, required: true, trim: true },
  alt: { type: String, trim: true, maxlength: 150, default: "" },
  isPrimary: { type: Boolean, default: false }
}, { _id: false });

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, trim: true, maxlength: 5000, default: "" },
  brand: { type: String, trim: true, maxlength: 100, default: "" },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0, default: null },
  currency: { type: String, trim: true, uppercase: true, default: "INR" },
  images: {
    type: [imageSchema],
    default: [],
    validate: [value => value.length <= 8, "A product can have at most 8 images"]
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
    validate: { validator: Number.isInteger, message: "Stock must be a whole number" }
  },
  sku: { type: String, trim: true, uppercase: true, maxlength: 80, default: "" },
  tags: [{ type: String, trim: true, lowercase: true, maxlength: 40 }],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });

productSchema.virtual("inStock").get(function () {
  return this.stock > 0;
});
productSchema.virtual("thumbnail").get(function () {
  const primary = this.images.find(image => image.isPrimary) || this.images[0];
  return primary ? primary.url : null;
});
productSchema.virtual("discountPercent").get(function () {
  if (!this.compareAtPrice || this.compareAtPrice <= this.price) return 0;
  return Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
});

productSchema.index({ isActive: 1, createdAt: -1 });
productSchema.index({ isActive: 1, price: 1 });
productSchema.index({ isActive: 1, category: 1, price: 1 });
productSchema.index({ isActive: 1, name: "text", brand: "text", tags: "text" });

productSchema.set("toJSON", { virtuals: true, transform: (_doc, ret) => { delete ret.id; return ret; } });

module.exports = mongoose.models.CustomerProduct || mongoose.model("CustomerProduct", productSchema);
