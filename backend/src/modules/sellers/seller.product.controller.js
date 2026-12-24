const Product = require("../customers/products/product.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const filter = { seller: req.user._id };
  if (req.query.status === "active") filter.isActive = true;
  if (req.query.status === "inactive") filter.isActive = false;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.$text = { $search: String(req.query.search).trim() };
  const sortMap = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, price_asc: { price: 1 }, price_desc: { price: -1 }, stock_asc: { stock: 1 } };
  const sort = sortMap[req.query.sort] || sortMap.newest;
  const [products, total] = await Promise.all([
    Product.find(filter).populate("category", "name slug").sort(sort).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter)
  ]);
  res.json({ success: true, results: products.length, data: { products, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } });
});

const getById = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.productId, seller: req.user._id }).populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found");
  res.json({ success: true, data: { product } });
});

module.exports = { list, getById };
