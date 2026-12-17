const Seller = require("../sellers/seller.model");
const User = require("../users/user.model");
const Product = require("../products/product.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

const listSellers = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.validated.query;
  const filter = status ? { status } : {};

  const [sellers, total] = await Promise.all([
    Seller.find(filter)
      .populate("user", "firstName lastName email phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Seller.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: {
      sellers,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    }
  });
});

const approveSeller = asyncHandler(async (req, res) => {
  const seller = await Seller.findById(req.validated.params.sellerId);
  if (!seller) throw new ApiError(404, "Seller application not found");

  if (!["pending", "rejected"].includes(seller.status)) {
    throw new ApiError(409, `Seller is already ${seller.status}`);
  }

  const userExists = await User.exists({ _id: seller.user });
  if (!userExists) throw new ApiError(404, "The seller's user account no longer exists");

  seller.status = "approved";
  seller.rejectionReason = "";
  seller.reviewedBy = req.user.id;
  seller.reviewedAt = new Date();
  await seller.save();

  // Only customers become sellers; other roles (like admin) are left untouched
  await User.updateOne({ _id: seller.user, role: "customer" }, { $set: { role: "seller" } });

  res.json({ success: true, message: "Seller approved", data: { seller } });
});

const rejectSeller = asyncHandler(async (req, res) => {
  const seller = await Seller.findById(req.validated.params.sellerId);
  if (!seller) throw new ApiError(404, "Seller application not found");

  if (seller.status !== "pending") {
    throw new ApiError(409, `Only pending applications can be rejected (current status: ${seller.status})`);
  }

  seller.status = "rejected";
  seller.rejectionReason = req.validated.body.reason;
  seller.reviewedBy = req.user.id;
  seller.reviewedAt = new Date();
  await seller.save();

  res.json({ success: true, message: "Seller rejected", data: { seller } });
});

const suspendSeller = asyncHandler(async (req, res) => {
  const seller = await Seller.findById(req.validated.params.sellerId);
  if (!seller) throw new ApiError(404, "Seller not found");
  if (seller.status !== "approved") {
    throw new ApiError(409, `Only approved sellers can be suspended (current status: ${seller.status})`);
  }

  seller.status = "suspended";
  seller.suspensionReason = req.validated.body.reason;
  seller.reviewedBy = req.user.id;
  seller.reviewedAt = new Date();
  await seller.save();

  res.json({ success: true, message: "Seller suspended", data: { seller } });
});

const reinstateSeller = asyncHandler(async (req, res) => {
  const seller = await Seller.findById(req.validated.params.sellerId);
  if (!seller) throw new ApiError(404, "Seller not found");
  if (seller.status !== "suspended") {
    throw new ApiError(409, `Only suspended sellers can be reinstated (current status: ${seller.status})`);
  }

  seller.status = "approved";
  seller.suspensionReason = "";
  seller.reviewedBy = req.user.id;
  seller.reviewedAt = new Date();
  await seller.save();

  res.json({ success: true, message: "Seller reinstated", data: { seller } });
});

const listProducts = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.validated.query;
  const filter = status ? { status } : {};

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("seller", "storeName status")
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: { products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } }
  });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.validated.params.productId)
    .populate("seller", "storeName status")
    .populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found");

  res.json({ success: true, data: { product } });
});

const blockProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.validated.params.productId);
  if (!product) throw new ApiError(404, "Product not found");
  if (product.status === "blocked") throw new ApiError(409, "Product is already blocked");

  product.status = "blocked";
  product.blockReason = req.validated.body.reason;
  await product.save();

  res.json({ success: true, message: "Product blocked", data: { product } });
});

const unblockProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.validated.params.productId);
  if (!product) throw new ApiError(404, "Product not found");
  if (product.status !== "blocked") throw new ApiError(409, "Product is not blocked");

  product.status = "draft";
  product.blockReason = "";
  await product.save();

  res.json({ success: true, message: "Product unblocked", data: { product } });
});

const countByStatus = async (Model, statuses) => {
  const rows = await Model.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(statuses.map((status) => [status, 0]));
  rows.forEach((row) => { counts[row._id] = row.count; });
  return { total: rows.reduce((sum, row) => sum + row.count, 0), ...counts };
};

const getDashboard = asyncHandler(async (req, res) => {
  const [users, sellers, products] = await Promise.all([
    User.countDocuments(),
    countByStatus(Seller, ["pending", "approved", "rejected", "suspended"]),
    countByStatus(Product, ["draft", "active", "blocked"])
  ]);

  res.json({ success: true, data: { users: { total: users }, sellers, products } });
});

module.exports = {
  listSellers,
  approveSeller,
  rejectSeller,
  suspendSeller,
  reinstateSeller,
  listProducts,
  getProduct,
  blockProduct,
  unblockProduct,
  getDashboard
};