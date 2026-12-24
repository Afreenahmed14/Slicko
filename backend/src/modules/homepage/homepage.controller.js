const mongoose = require('mongoose');
const Campaign = require('./campaign.model');
const Offer = require('./offer.model');
const Brand = require('./brand.model');
const Category = require('../categories/category.model');
const Product = require('../customers/products/product.model');
const Order = require('../customers/orders/order.model');
const Newsletter = require('../newsletter/newsletter.model');
const cloudinary = require('../../config/cloudinary');
const env = require('../../config/env');
const ApiError = require('../../utils/apiError');
const asyncHandler = require('../../utils/asyncHandler');

const activeWindow = now => ({ $and: [
  { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
  { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] }
] });
const publicCampaigns = asyncHandler(async (req, res) => {
  const filter = { isActive: true, isPublished: true, ...activeWindow(new Date()) };
  if (req.query.placement) filter.placement = req.query.placement;
  const campaigns = await Campaign.find(filter).sort({ priority: -1, createdAt: -1 }).limit(20);
  res.json({ success: true, results: campaigns.length, data: { campaigns } });
});
const publicOffers = asyncHandler(async (_req, res) => {
  const offers = await Offer.find({ isActive: true, isPublished: true, showOnHomepage: true, ...activeWindow(new Date()) })
    .populate({ path: 'products', match: { isActive: true }, select: 'name slug brand price compareAtPrice images stock isFeatured' })
    .sort({ endsAt: 1, createdAt: -1 }).limit(30);
  res.json({ success: true, results: offers.length, data: { offers } });
});
const publicBrands = asyncHandler(async (_req, res) => {
  const brands = await Brand.find({ isPublished: true }).sort({ displayOrder: 1, name: 1 }).limit(40);
  res.json({ success: true, results: brands.length, data: { brands } });
});
const publicCollections = asyncHandler(async (_req, res) => {
  const collections = await Category.find({ type: 'collection', isActive: true, showOnHomepage: true })
    .sort({ displayOrder: 1, name: 1 }).limit(24);
  res.json({ success: true, results: collections.length, data: { collections } });
});
const bestSellers = asyncHandler(async (req, res) => {
  const limit = Math.min(24, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const rows = await Order.aggregate([
    { $match: { orderStatus: { $nin: ['cancelled', 'pending_payment'] } } },
    { $unwind: '$items' },
    { $match: { 'items.product': { $ne: null } } },
    { $group: { _id: '$items.product', unitsSold: { $sum: '$items.quantity' } } },
    { $sort: { unitsSold: -1 } }, { $limit: limit }
  ]);
  let products = [];
  if (rows.length) {
    const ids = rows.map(row => row._id);
    const docs = await Product.find({ _id: { $in: ids }, isActive: true, stock: { $gt: 0 } }).populate('category', 'name slug');
    const byId = new Map(docs.map(doc => [String(doc._id), doc]));
    products = rows.map(row => byId.get(String(row._id))).filter(Boolean);
  }
  if (!products.length) products = await Product.find({ isActive: true, stock: { $gt: 0 }, isFeatured: true }).populate('category', 'name slug').sort({ createdAt: -1 }).limit(limit);
  res.json({ success: true, results: products.length, data: { products } });
});

const uploadAsset = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose an image file');
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) throw new ApiError(503, 'Cloudinary is not configured');
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'slicko/homepage', resource_type: 'image', transformation: [{ width: 2000, height: 1200, crop: 'limit' }, { quality: 'auto' }, { fetch_format: 'auto' }] }, (error, uploaded) => error ? reject(error) : resolve(uploaded));
    stream.end(req.file.buffer);
  });
  res.status(201).json({ success: true, message: 'Homepage image uploaded', data: { url: result.secure_url, publicId: result.public_id } });
});
const slugify = value => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const adminCampaigns = asyncHandler(async (_req, res) => { const items = await Campaign.find().sort({ priority: -1, updatedAt: -1 }); res.json({ success: true, results: items.length, data: { campaigns: items } }); });
const adminOffers = asyncHandler(async (_req, res) => { const items = await Offer.find().populate('products', 'name price compareAtPrice images stock').sort({ updatedAt: -1 }); res.json({ success: true, results: items.length, data: { offers: items } }); });
const adminBrands = asyncHandler(async (_req, res) => { const items = await Brand.find().sort({ displayOrder: 1, name: 1 }); res.json({ success: true, results: items.length, data: { brands: items } }); });
const adminCollections = asyncHandler(async (_req, res) => { const items = await Category.find({ type: 'collection' }).sort({ displayOrder: 1, name: 1 }); res.json({ success: true, results: items.length, data: { collections: items } }); });
const createCampaign = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (!body.title || !body.desktopImage || !['hero', 'promo', 'seasonal'].includes(body.placement)) throw new ApiError(400, 'title, desktopImage and valid placement are required');
  const campaign = await Campaign.create(body);
  res.status(201).json({ success: true, message: 'Campaign created', data: { campaign } });
});
const updateCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!campaign) throw new ApiError(404, 'Campaign not found');
  res.json({ success: true, data: { campaign } });
});
const deleteCampaign = asyncHandler(async (req, res) => { const item = await Campaign.findByIdAndDelete(req.params.id); if (!item) throw new ApiError(404, 'Campaign not found'); res.json({ success: true, message: 'Campaign deleted' }); });
const createOffer = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  if (!body.name) throw new ApiError(400, 'Offer name is required');
  if (body.products?.some(id => !mongoose.isValidObjectId(id))) throw new ApiError(400, 'Offer contains an invalid product ID');
  const offer = await Offer.create(body);
  res.status(201).json({ success: true, message: 'Offer created', data: { offer } });
});
const updateOffer = asyncHandler(async (req, res) => { const item = await Offer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!item) throw new ApiError(404, 'Offer not found'); res.json({ success: true, data: { offer: item } }); });
const deleteOffer = asyncHandler(async (req, res) => { const item = await Offer.findByIdAndDelete(req.params.id); if (!item) throw new ApiError(404, 'Offer not found'); res.json({ success: true, message: 'Offer deleted' }); });
const createBrand = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim(); const logo = String(req.body.logo || '').trim();
  if (!name || !logo) throw new ApiError(400, 'Brand name and logo URL are required');
  const brand = await Brand.create({ ...req.body, name, logo, slug: req.body.slug || slugify(name) });
  res.status(201).json({ success: true, message: 'Brand created', data: { brand } });
});
const updateBrand = asyncHandler(async (req, res) => { const item = await Brand.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!item) throw new ApiError(404, 'Brand not found'); res.json({ success: true, data: { brand: item } }); });
const deleteBrand = asyncHandler(async (req, res) => { const item = await Brand.findByIdAndDelete(req.params.id); if (!item) throw new ApiError(404, 'Brand not found'); res.json({ success: true, message: 'Brand deleted' }); });
const createCollection = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim(); if (!name) throw new ApiError(400, 'Collection name is required');
  const collection = await Category.create({ ...req.body, name, slug: req.body.slug || slugify(name), type: 'collection', showOnHomepage: req.body.showOnHomepage !== false });
  res.status(201).json({ success: true, message: 'Collection created', data: { collection } });
});
const updateCollection = asyncHandler(async (req, res) => { const item = await Category.findOneAndUpdate({ _id: req.params.id, type: 'collection' }, req.body, { new: true, runValidators: true }); if (!item) throw new ApiError(404, 'Collection not found'); res.json({ success: true, data: { collection: item } }); });
const deleteCollection = asyncHandler(async (req, res) => { const item = await Category.findOneAndUpdate({ _id: req.params.id, type: 'collection' }, { isActive: false, showOnHomepage: false }, { new: true }); if (!item) throw new ApiError(404, 'Collection not found'); res.json({ success: true, message: 'Collection unpublished' }); });
const subscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, 'A valid email address is required');
  try { const subscription = await Newsletter.create({ email }); res.status(201).json({ success: true, message: 'Subscription successful', data: { subscription: { email: subscription.email } } }); }
  catch (error) { if (error.code === 11000) throw new ApiError(409, 'This email is already subscribed'); throw error; }
});
module.exports = { uploadAsset, adminCampaigns, adminOffers, adminBrands, adminCollections, publicCampaigns, publicOffers, publicBrands, publicCollections, bestSellers, createCampaign, updateCampaign, deleteCampaign, createOffer, updateOffer, deleteOffer, createBrand, updateBrand, deleteBrand, createCollection, updateCollection, deleteCollection, subscribe };
