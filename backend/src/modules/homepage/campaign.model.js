const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  eyebrow: { type: String, trim: true, maxlength: 80, default: '' },
  badgeText: { type: String, trim: true, maxlength: 40, default: '' },
  discountPercentage: { type: Number, min: 0, max: 100, default: 0 },
  desktopImage: { type: String, required: true, trim: true },
  mobileImage: { type: String, trim: true, default: '' },
  ctaText: { type: String, trim: true, maxlength: 40, default: 'Shop Now' },
  ctaLink: { type: String, trim: true, default: '/new-arrivals' },
  placement: { type: String, enum: ['hero', 'promo', 'seasonal'], required: true, index: true },
  priority: { type: Number, default: 0 },
  startsAt: { type: Date, default: null },
  endsAt: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
  isPublished: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });
schema.index({ isActive: 1, isPublished: 1, placement: 1, priority: -1 });
module.exports = mongoose.model('HomepageCampaign', schema);
