const mongoose = require("mongoose");

const reelSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  caption: { type: String, trim: true, maxlength: 2000, default: "" },
  videoUrl: { type: String, required: true, trim: true },
  imageUrl: { type: String, trim: true, default: "" },
  category: { type: String, enum: ["Streetwear", "Festive", "Everyday", "Workwear", "Trending"], default: "Trending" },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: "CustomerProduct" }],
  outfitName: { type: String, trim: true, maxlength: 120, default: "" },
  outfitDescription: { type: String, trim: true, maxlength: 500, default: "" },
  audioTitle: { type: String, trim: true, maxlength: 120, default: "" },
  audioArtist: { type: String, trim: true, maxlength: 120, default: "" },
  views: { type: Number, default: 0, min: 0 },
  likesCount: { type: Number, default: 0, min: 0 },
  isPublished: { type: Boolean, default: false, index: true },
  publishedAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });

reelSchema.index({ isPublished: 1, publishedAt: -1 });
module.exports = mongoose.models.SlickoReel || mongoose.model("SlickoReel", reelSchema);
