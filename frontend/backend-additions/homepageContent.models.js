const mongoose = require('mongoose');
const { Schema } = mongoose;
const T = { timestamps: true };

const Collection = mongoose.model('Collection', new Schema({
  name: { type: String, required: true, trim: true }, slug: { type: String, index: true },
  image: { type: String, required: true },            // Cloudinary URL
  isPublished: { type: Boolean, default: false }, showOnHomepage: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
}, T));

const Campaign = mongoose.model('Campaign', new Schema({
  title: { type: String, required: true }, eyebrow: String, description: String, badgeText: String,
  discountPercentage: Number,
  desktopImage: { type: String, required: true }, mobileImage: String,       // Cloudinary URLs
  ctaText: { type: String, default: 'Shop Now' }, ctaLink: { type: String, default: '/new-arrivals' },
  placement: { type: String, enum: ['hero', 'promo', 'seasonal', 'shop-the-look'], default: 'hero', index: true },
  priority: { type: Number, default: 0 },
  startsAt: Date, endsAt: Date, isPublished: { type: Boolean, default: false },
}, T));

const Offer = mongoose.model('Offer', new Schema({
  name: { type: String, required: true }, description: String, bannerImage: String,
  discountPercentage: { type: Number, min: 1, max: 95, required: true },
  products: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  startsAt: { type: Date, required: true }, endsAt: { type: Date, required: true },
  isPublished: { type: Boolean, default: false }, showOnHomepage: { type: Boolean, default: true },
}, T));

const Brand = mongoose.model('Brand', new Schema({
  name: { type: String, required: true, unique: true }, slug: String, logo: { type: String, required: true },
  isPublished: { type: Boolean, default: false }, displayOrder: { type: Number, default: 0 },
}, T));

const Subscriber = mongoose.model('Subscriber', new Schema({ email: { type: String, required: true, unique: true, lowercase: true, trim: true } }, T));

module.exports = { Collection, Campaign, Offer, Brand, Subscriber };
