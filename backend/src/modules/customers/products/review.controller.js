const mongoose = require("mongoose");
const Review = require("./review.model");
const Product = require("./product.model");
const Order = require("../orders/order.model");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) throw new ApiError(400, "Invalid product ID");
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = { product: productId, status: "approved" };
  const ratingFilter = Number(req.query.filter);
  if (Number.isInteger(ratingFilter) && ratingFilter >= 1 && ratingFilter <= 5) filter.rating = ratingFilter;
  const sortMap = { recent: { createdAt: -1 }, highest: { rating: -1, createdAt: -1 }, lowest: { rating: 1, createdAt: -1 }, helpful: { helpfulVotes: -1, createdAt: -1 } };
  const sort = sortMap[req.query.sort] || sortMap.recent;
  const [rows, total, grouped] = await Promise.all([
    Review.find(filter).populate("user", "firstName lastName").sort(sort)
      .skip((page - 1) * limit).limit(limit).lean(),
    Review.countDocuments(filter),
    Review.aggregate([
      { $match: { product: productId, status: "approved" } },
      { $group: { _id: "$rating", count: { $sum: 1 }, average: { $avg: "$rating" } } }
    ])
  ]);
  const distribution = [1, 2, 3, 4, 5].map(star => grouped.find(g => g._id === star)?.count || 0);
  const average = total ? grouped.reduce((sum, g) => sum + g.average * g.count, 0) / total : undefined;
  res.json({ success: true, data: {
    total, average, distribution,
    items: rows.map(r => ({
      id: String(r._id),
      author: [r.user?.firstName, r.user?.lastName].filter(Boolean).join(" ") || "Verified customer",
      rating: r.rating, title: r.title || undefined, text: r.text,
      date: r.createdAt, verifiedPurchase: true, helpfulCount: (r.helpfulVotes || []).length
    }))
  }});
});

const create = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { orderId, rating, title = "", text } = req.validated.body;
  const product = await Product.findOne({ _id: productId, isActive: true }).select("_id");
  if (!product) throw new ApiError(404, "Product not found");
  const order = await Order.findOne({
    _id: orderId, user: req.user._id, orderStatus: "delivered",
    "items.product": product._id
  }).select("_id");
  if (!order) throw new ApiError(403, "A delivered order containing this product is required to review it");
  try {
    const review = await Review.create({ product: product._id, user: req.user._id, order: order._id, rating, title, text, status: "pending" });
    res.status(201).json({ success: true, message: "Review submitted for moderation", data: { reviewId: String(review._id), status: review.status } });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, "You have already reviewed this product for this order");
    throw error;
  }
});

const voteHelpful = asyncHandler(async (req, res) => {
  const review = await Review.findOne({ _id: req.params.reviewId, status: "approved" });
  if (!review) throw new ApiError(404, "Review not found");
  const userId = String(req.user._id);
  const exists = review.helpfulVotes.some(id => String(id) === userId);
  if (req.method === "POST" && !exists) review.helpfulVotes.push(req.user._id);
  if (req.method === "DELETE" && exists) review.helpfulVotes = review.helpfulVotes.filter(id => String(id) !== userId);
  await review.save();
  res.json({ success: true, data: { helpfulCount: review.helpfulVotes.length } });
});

module.exports = { list, create, voteHelpful };
