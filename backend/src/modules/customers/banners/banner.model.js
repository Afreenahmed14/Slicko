const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  subtitle: { type: String, trim: true, maxlength: 200, default: "" },
  imageUrl: { type: String, required: true, trim: true },
  link: { type: String, trim: true, default: "" },
  sortOrder: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  startsAt: { type: Date, default: null },
  endsAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });
module.exports = mongoose.model("Banner", schema);
