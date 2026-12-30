const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/apiError');
const cloudinary = require('../../config/cloudinary');
const Reel = require('./reel.model');
const Product = require('../customers/products/product.model');
const User = require('../users/user.model');

const env = require('../../config/env');

// Pixabay requires API responses to be cached for at least 24 hours.
const PIXABAY_CACHE_TTL = 24 * 60 * 60 * 1000;
const searchCache = new Map();

const pixabay = async (params) => {
  if (!env.PIXABAY_API_KEY) {
    throw new ApiError(503, 'PIXABAY_API_KEY is not configured in backend/.env.');
  }
  const cacheKey = new URLSearchParams(params).toString();
  const cached = searchCache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < PIXABAY_CACHE_TTL) return cached.data;

  const url = new URL('https://pixabay.com/api/videos/');
  url.search = new URLSearchParams({ key: env.PIXABAY_API_KEY, ...params }).toString();
  let response;
  try {
    response = await fetch(url);
  } catch (error) {
    throw new ApiError(502, `Could not connect to Pixabay: ${error.message}`);
  }
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    if (response.status === 400 && /invalid or missing api key/i.test(body)) {
      throw new ApiError(502, 'Pixabay rejected PIXABAY_API_KEY. Copy the API key from the logged-in Pixabay API documentation and replace the value in backend/.env.');
    }
    throw new ApiError(502, `Pixabay request failed (${response.status}). ${body.slice(0, 300)}`);
  }
  const data = await response.json();
  searchCache.set(cacheKey, { savedAt: Date.now(), data });
  return data;
};
const cloudinaryReady = () => {
  const env = require('../../config/env');
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) throw new ApiError(503, 'Cloudinary credentials are not configured.');
};
const searchVideos = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) throw new ApiError(400, 'Provide a fashion video search query (at least 2 characters).');
  const data = await pixabay({ q, per_page: '20', safesearch: 'true', video_type: 'film' });
  const videos = (data.hits || []).map(hit => ({
    id: hit.id, pageURL: hit.pageURL, tags: hit.tags, user: hit.user,
    duration: hit.duration, views: hit.views,
    thumbnail: hit.videos?.medium?.thumbnail || hit.videos?.small?.thumbnail || '',
    videoUrl: hit.videos?.large?.url || hit.videos?.medium?.url || hit.videos?.small?.url || ''
  })).filter(v => v.videoUrl);
  res.json({ success: true, data: { total: data.total || 0, videos } });
});

const importReel = asyncHandler(async (req, res) => {
  cloudinaryReady();
  const { videoUrl, thumbnailUrl, title, caption = '', category = 'Trending', productIds = [], publish = false } = req.body;
  if (!videoUrl || !title) throw new ApiError(400, 'title and videoUrl are required.');
  const creator = await User.findById(req.user._id);
  if (!creator) throw new ApiError(401, 'Admin account not found.');
  const [video, image] = await Promise.all([
    cloudinary.uploader.upload(videoUrl, { resource_type: 'video', folder: 'slicko/reels', use_filename: false }),
    thumbnailUrl ? cloudinary.uploader.upload(thumbnailUrl, { resource_type: 'image', folder: 'slicko/reels/thumbnails' }) : Promise.resolve(null)
  ]);
  const products = productIds.length ? await Product.find({ _id: { $in: productIds }, isActive: true }).select('_id') : [];
  const reel = await Reel.create({ title, caption, videoUrl: video.secure_url, imageUrl: image?.secure_url || '', category, creator: creator._id, products: products.map(p => p._id), isPublished: Boolean(publish), publishedAt: publish ? new Date() : null });
  res.status(201).json({ success: true, data: { reel } });
});

const listAdmin = asyncHandler(async (_req, res) => {
  const reels = await Reel.find().sort({ createdAt: -1 }).limit(100).populate('products', 'name price images');
  res.json({ success: true, data: { reels } });
});
const publishReel = asyncHandler(async (req, res) => {
  const reel = await Reel.findByIdAndUpdate(req.params.reelId, { isPublished: true, publishedAt: new Date() }, { new: true });
  if (!reel) throw new ApiError(404, 'Reel not found.');
  res.json({ success: true, data: { reel } });
});
const deleteReel = asyncHandler(async (req, res) => {
  const reel = await Reel.findByIdAndDelete(req.params.reelId);
  if (!reel) throw new ApiError(404, 'Reel not found.');
  res.json({ success: true, message: 'Reel deleted.' });
});
module.exports = { searchVideos, importReel, listAdmin, publishReel, deleteReel };
