const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  isActive: { type: Boolean, default: true },
  source: { type: String, default: 'homepage' }
}, { timestamps: true, versionKey: false });
module.exports = mongoose.model('NewsletterSubscription', schema);
