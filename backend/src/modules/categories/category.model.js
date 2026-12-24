const mongoose = require("mongoose");
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  type: { type: String, enum: ["category", "collection", "subcategory"], default: "category" },
  description: { type: String, default: "" },
  imageUrl: { type: String, trim: true, default: "" },
  showOnHomepage: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 }
}, { timestamps: true, versionKey: false });
categorySchema.index({ isActive: 1, sortOrder: 1 });
module.exports = mongoose.model("Category", categorySchema);
