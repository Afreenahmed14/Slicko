const asyncHandler = require("../../utils/asyncHandler");
const ApiError = require("../../utils/apiError");
const cloudinary = require("../../config/cloudinary");
const Product = require("../customers/products/product.model");
const Reel = require("../explore/reel.model");

const pixabay = async (endpoint, query) => {
  if (!process.env.PIXABAY_API_KEY) throw new ApiError(503, "PIXABAY_API_KEY is not configured.");
  const url = new URL(endpoint);
  url.searchParams.set("key", process.env.PIXABAY_API_KEY);
  url.searchParams.set("q", query);
  url.searchParams.set("safesearch", "true");
  url.searchParams.set("per_page", "20");
  const response = await fetch(url);
  if (!response.ok) throw new ApiError(502, `Pixabay request failed (${response.status}).`);
  return response.json();
};
const ensureCloudinary = () => {
  const env = require("../../config/env");
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET)
    throw new ApiError(503, "Cloudinary is not configured.");
};
const searchImages = asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (q.length < 2) throw new ApiError(400, "Search query must contain at least 2 characters.");
  const data = await pixabay("https://pixabay.com/api/", q);
  res.json({ success: true, data: { total: data.total || 0, images: (data.hits || []).map(x => ({
    id: x.id, tags: x.tags, previewURL: x.previewURL, webformatURL: x.webformatURL,
    largeImageURL: x.largeImageURL, pageURL: x.pageURL, user: x.user
  })) } });
});
const searchVideos = asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim();
  if (q.length < 2) throw new ApiError(400, "Search query must contain at least 2 characters.");
  const data = await pixabay("https://pixabay.com/api/videos/", q);
  res.json({ success: true, data: { total: data.total || 0, videos: (data.hits || []).map(x => ({
    id: x.id, tags: x.tags, duration: x.duration, pageURL: x.pageURL,
    thumbnail: x.videos?.medium?.thumbnail || x.videos?.small?.thumbnail || "",
    videoUrl: x.videos?.large?.url || x.videos?.medium?.url || x.videos?.small?.url || ""
  })).filter(x => x.videoUrl) } });
});
const ownedProduct = async (productId, sellerId) => {
  const product = await Product.findOne({ _id: productId, seller: sellerId });
  if (!product) throw new ApiError(404, "Product not found in your store.");
  return product;
};
const importProductImage = asyncHandler(async (req, res) => {
  ensureCloudinary();
  const { productId, imageUrl, alt = "" } = req.body;
  if (!imageUrl) throw new ApiError(400, "imageUrl is required.");
  const product = await ownedProduct(productId, req.user._id);
  const uploaded = await cloudinary.uploader.upload(imageUrl, {
    folder: `slicko/sellers/${req.user._id}/products`, resource_type: "image",
    transformation: [{ width: 1200, height: 1600, crop: "limit" }, { quality: "auto" }, { fetch_format: "auto" }]
  });
  product.images.push({ url: uploaded.secure_url, publicId: uploaded.public_id, alt: alt || product.name, isPrimary: product.images.length === 0 });
  await product.save();
  res.status(201).json({ success: true, data: { product } });
});
const createReel = asyncHandler(async (req, res) => {
  ensureCloudinary();
  const { productIds = [], videoUrl, thumbnailUrl = "", title, caption = "", category = "Trending", publish = false } = req.body;
  if (!videoUrl || !title) throw new ApiError(400, "title and videoUrl are required.");
  if (!Array.isArray(productIds)) throw new ApiError(400, "productIds must be an array.");
  const products = productIds.length ? await Product.find({ _id: { $in: productIds }, seller: req.user._id, isActive: true }).select("_id") : [];
  if (products.length !== productIds.length) throw new ApiError(403, "Reels can only be linked to your own active products.");
  const [video, thumbnail] = await Promise.all([
    cloudinary.uploader.upload(videoUrl, { resource_type: "video", folder: `slicko/sellers/${req.user._id}/reels` }),
    thumbnailUrl ? cloudinary.uploader.upload(thumbnailUrl, { resource_type: "image", folder: `slicko/sellers/${req.user._id}/reels/thumbnails` }) : Promise.resolve(null)
  ]);
  const reel = await Reel.create({
    title, caption, videoUrl: video.secure_url, imageUrl: thumbnail?.secure_url || "",
    category, creator: req.user._id, products: products.map(p => p._id),
    isPublished: Boolean(publish), publishedAt: publish ? new Date() : null
  });
  res.status(201).json({ success: true, data: { reel } });
});
const listReels = asyncHandler(async (req, res) => {
  const reels = await Reel.find({ creator: req.user._id }).sort({ createdAt: -1 }).populate("products", "name price images");
  res.json({ success: true, data: { reels } });
});
const updateReel = asyncHandler(async (req, res) => {
  const allowed = ["title", "caption", "category", "imageUrl", "products"];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  if (updates.products) {
    const products = await Product.find({ _id: { $in: updates.products }, seller: req.user._id, isActive: true }).select("_id");
    if (products.length !== updates.products.length) throw new ApiError(403, "Reels can only link your own active products.");
  }
  if (req.body.isPublished !== undefined) {
    updates.isPublished = Boolean(req.body.isPublished);
    updates.publishedAt = updates.isPublished ? new Date() : null;
  }
  const reel = await Reel.findOneAndUpdate({ _id: req.params.reelId, creator: req.user._id }, { $set: updates }, { new: true, runValidators: true });
  if (!reel) throw new ApiError(404, "Reel not found in your store.");
  res.json({ success: true, data: { reel } });
});
const deleteReel = asyncHandler(async (req, res) => {
  const reel = await Reel.findOneAndDelete({ _id: req.params.reelId, creator: req.user._id });
  if (!reel) throw new ApiError(404, "Reel not found in your store.");
  res.json({ success: true, message: "Reel deleted." });
});
module.exports = { searchImages, searchVideos, importProductImage, createReel, listReels, updateReel, deleteReel };
