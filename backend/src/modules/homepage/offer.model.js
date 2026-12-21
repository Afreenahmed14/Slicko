const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  discountPercentage: { type: Number, min: 0, max: 100, default: 0 },
  bannerImage: { type: String, trim: true, default: '' },
  ctaLink: { type: String, trim: true, default: '/deals' },
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  startsAt: { type: Date, default: null },
  endsAt: { type: Date, default: null },
  showOnHomepage: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isPublished: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });
schema.index({ isActive: 1, isPublished: 1, showOnHomepage: 1, endsAt: 1 });
module.exports = mongoose.model('HomepageOffer', schema);
