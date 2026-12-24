const express = require('express');
const { Collection, Campaign, Offer, Brand, Subscriber } = require('./homepageContent.models');
// --- ADAPT THESE to your project ---------------------------------------------
const { protect, authorize } = require('../middleware/auth');   // PLACEHOLDER names
const Product = require('../models/Product');
const Order = require('../models/Order');
// -----------------------------------------------------------------------------
const router = express.Router();
const wrap = fn => (req, res, next) => fn(req, res).catch(next);
const now = () => new Date();
const inWindow = () => ({ $or: [{ startsAt: null }, { startsAt: { $lte: now() } }], $and: [{ $or: [{ endsAt: null }, { endsAt: { $gt: now() } }] }] });
const liveProduct = { isPublished: true, isActive: true };   // adapt to your Product flags

// ---------- public ----------
router.get('/collections', wrap(async (req, res) => {
  const q = { isPublished: true }; if (req.query.homepage === 'true') q.showOnHomepage = true;
  res.json({ data: await Collection.find(q).sort('displayOrder') });
}));
router.get('/campaigns', wrap(async (req, res) => {
  res.json({ data: await Campaign.find({ isPublished: true, ...inWindow() }).sort('-priority') });
}));
router.get('/offers', wrap(async (req, res) => {
  const q = { isPublished: true, startsAt: { $lte: now() }, endsAt: { $gt: now() } }; if (req.query.homepage === 'true') q.showOnHomepage = true;
  res.json({ data: await Offer.find(q).sort('endsAt').populate({ path: 'products', match: liveProduct }) });
}));
router.get('/brands', wrap(async (req, res) => res.json({ data: await Brand.find({ isPublished: true }).sort('displayOrder') })));

// Best sellers = real units sold from orders (no invented numbers). ADAPT to your Order schema.
router.get('/products/best-sellers', wrap(async (req, res) => {
  const top = await Order.aggregate([
    { $match: { status: { $nin: ['Cancelled', 'Returned'] } } }, { $unwind: '$items' },
    { $group: { _id: '$items.product', sold: { $sum: '$items.quantity' } } }, { $sort: { sold: -1 } }, { $limit: Number(req.query.limit) || 10 },
  ]);
  const prods = await Product.find({ _id: { $in: top.map(t => t._id) }, ...liveProduct });
  const rank = new Map(top.map((t, i) => [String(t._id), i]));
  res.json({ data: prods.sort((a, b) => rank.get(String(a._id)) - rank.get(String(b._id))) });
}));

// Personalised: categories from the customer's own past orders. Empty array if no history (frontend then hides the section).
router.get('/products/recommendations', protect, wrap(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).limit(20).populate('items.product', 'category');
  const cats = [...new Set(orders.flatMap(o => o.items.map(i => i.product && i.product.category)).filter(Boolean).map(String))];
  if (!cats.length) return res.json({ data: [] });
  res.json({ data: await Product.find({ category: { $in: cats }, ...liveProduct }).sort('-createdAt').limit(Number(req.query.limit) || 6) });
}));

router.post('/newsletter/subscribe', wrap(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Invalid email' });
  if (await Subscriber.exists({ email })) return res.status(409).json({ message: 'Already subscribed' });
  await Subscriber.create({ email }); res.status(201).json({ message: 'Subscribed' });
}));

// ---------- admin (auth + admin role) ----------
const crud = (path, Model) => {
  const guard = [protect, authorize('admin')];
  router.get(`/admin/${path}`, ...guard, wrap(async (_q, res) => res.json({ data: await Model.find().sort('-createdAt') })));
  router.post(`/admin/${path}`, ...guard, wrap(async (req, res) => res.status(201).json({ data: await Model.create(req.body) })));
  router.put(`/admin/${path}/:id`, ...guard, wrap(async (req, res) => res.json({ data: await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }) })));
  router.delete(`/admin/${path}/:id`, ...guard, wrap(async (req, res) => { await Model.findByIdAndDelete(req.params.id); res.json({ message: 'Deleted' }); }));
};
crud('collections', Collection); crud('campaigns', Campaign); crud('offers', Offer); crud('brands', Brand);

module.exports = router;
