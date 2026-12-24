const mongoose = require("mongoose");
const Reel = require("./reel.model");
const ReelLike = require("./reel-like.model");
const CreatorFollow = require("./creator-follow.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

const asProduct = product => ({
  id: String(product._id),
  name: product.name,
  price: product.price,
  currency: product.currency || "INR",
  imageUrl: product.thumbnail || product.images?.[0]?.url || null,
  imageKey: product.images?.find(image => image.isPrimary)?.publicId || product.images?.[0]?.publicId,
  category: product.category?.slug || product.category?.name || undefined
});

const serialize = (doc, liked = false, following = false) => ({
  id: String(doc._id),
  title: doc.title,
  caption: doc.caption || "",
  views: doc.views || 0,
  durationSec: undefined,
  category: doc.category,
  videoUrl: doc.videoUrl,
  imageUrl: doc.imageUrl || null,
  creator: doc.creator ? {
    id: String(doc.creator._id),
    name: [doc.creator.firstName, doc.creator.lastName].filter(Boolean).join(" "),
    handle: doc.creator.email ? doc.creator.email.split("@")[0] : "creator",
    avatarUrl: null,
    following
  } : null,
  engagement: { likes: doc.likesCount || 0, liked },
  audio: doc.audioTitle ? { title: doc.audioTitle, artist: doc.audioArtist || "" } : null,
  outfit: doc.outfitName || doc.outfitDescription ? { name: doc.outfitName || "The Look", description: doc.outfitDescription || "" } : null,
  products: (doc.products || []).filter(p => p && p.isActive && p.stock > 0).map(asProduct)
});

const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(30, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const filter = { isPublished: true, publishedAt: { $lte: new Date() } };
  if (req.query.category) filter.category = req.query.category;
  const docs = await Reel.find(filter).populate("creator", "firstName lastName email")
    .populate({ path: "products", select: "name price currency images category stock isActive", populate: { path: "category", select: "name slug" } })
    .sort({ publishedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit);
  const ids = docs.map(d => d._id);
  const [likes, follows] = req.user
    ? await Promise.all([
        ReelLike.find({ reel: { $in: ids }, user: req.user._id }).select("reel"),
        CreatorFollow.find({ creator: { $in: docs.map(d => d.creator?._id).filter(Boolean) }, follower: req.user._id }).select("creator")
      ])
    : [[], []];
  const liked = new Set(likes.map(x => String(x.reel)));
  const following = new Set(follows.map(x => String(x.creator)));
  res.json({ success: true, data: { reels: docs.map(d => serialize(d, liked.has(String(d._id)), following.has(String(d.creator?._id)))), page, limit, hasMore: docs.length === limit } });
});

const recommended = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.reelId)) throw new ApiError(400, "Invalid reel ID");
  const current = await Reel.findOne({ _id: req.params.reelId, isPublished: true }).select("category creator");
  if (!current) throw new ApiError(404, "Reel not found");
  const docs = await Reel.find({ _id: { $ne: current._id }, isPublished: true, publishedAt: { $lte: new Date() }, $or: [{ category: current.category }, { creator: current.creator }] })
    .populate("creator", "firstName lastName email")
    .populate({ path: "products", select: "name price currency images category stock isActive", populate: { path: "category", select: "name slug" } })
    .sort({ publishedAt: -1 }).limit(Math.min(12, Math.max(1, Number.parseInt(req.query.limit, 10) || 6)));
  res.json({ success: true, data: docs.map(d => serialize(d)) });
});

const like = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.reelId)) throw new ApiError(400, "Invalid reel ID");
  const reel = await Reel.findOne({ _id: req.params.reelId, isPublished: true });
  if (!reel) throw new ApiError(404, "Reel not found");
  await ReelLike.updateOne({ reel: reel._id, user: req.user._id }, { $setOnInsert: { reel: reel._id, user: req.user._id } }, { upsert: true });
  reel.likesCount = await ReelLike.countDocuments({ reel: reel._id });
  await reel.save();
  res.json({ success: true, data: { liked: true, likes: reel.likesCount } });
});

const unlike = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.reelId)) throw new ApiError(400, "Invalid reel ID");
  const reel = await Reel.findOne({ _id: req.params.reelId, isPublished: true });
  if (!reel) throw new ApiError(404, "Reel not found");
  await ReelLike.deleteOne({ reel: reel._id, user: req.user._id });
  reel.likesCount = await ReelLike.countDocuments({ reel: reel._id });
  await reel.save();
  res.json({ success: true, data: { liked: false, likes: reel.likesCount } });
});

const follow = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.creatorId)) throw new ApiError(400, "Invalid creator ID");
  if (String(req.params.creatorId) === String(req.user._id)) throw new ApiError(400, "You cannot follow yourself");
  const hasPublishedReel = await Reel.exists({ creator: req.params.creatorId, isPublished: true });
  if (!hasPublishedReel) throw new ApiError(404, "Creator not found");
  await CreatorFollow.updateOne({ creator: req.params.creatorId, follower: req.user._id }, { $setOnInsert: { creator: req.params.creatorId, follower: req.user._id } }, { upsert: true });
  res.json({ success: true, data: { following: true } });
});

const unfollow = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.creatorId)) throw new ApiError(400, "Invalid creator ID");
  await CreatorFollow.deleteOne({ creator: req.params.creatorId, follower: req.user._id });
  res.json({ success: true, data: { following: false } });
});

module.exports = { list, recommended, like, unlike, follow, unfollow };
