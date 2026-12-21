const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  logo: { type: String, required: true, trim: true },
  website: { type: String, trim: true, default: '' },
  displayOrder: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true }
}, { timestamps: true, versionKey: false });
schema.index({ isPublished: 1, displayOrder: 1 });
module.exports = mongoose.model('HomepageBrand', schema);
