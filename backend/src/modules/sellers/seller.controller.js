const Seller = require("./seller.model");
const Product = require("../products/product.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

const apply = asyncHandler(async (req, res) => {
  const existing = await Seller.findOne({ user: req.user.id });
  if (existing) {
    throw new ApiError(409, `You already have a seller application (status: ${existing.status})`);
  }

  const seller = await Seller.create({
    ...req.validated.body,
    user: req.user.id,
    status: "pending"
  });

  res.status(201).json({
    success: true,
    message: "Seller application submitted. Waiting for admin approval.",
    data: { seller }
  });
});

const me = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user.id });
  if (!seller) throw new ApiError(404, "You have not applied as a seller");
  res.json({ success: true, data: { seller } });
});

const dashboard = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user.id });
  if (!seller || seller.status !== "approved") {
    throw new ApiError(403, "Only approved sellers can view the dashboard");
  }

  const items = await Product.find({ seller: seller._id }).select("name status variants");
  const products = { total: items.length, draft: 0, active: 0, blocked: 0 };
  const lowStock = [];
  let totalStock = 0;

  items.forEach((product) => {
    products[product.status] += 1;
    product.variants.forEach((variant) => {
      totalStock += variant.stock;
      if (variant.stock <= 5) {
        lowStock.push({ productId: product._id, name: product.name, sku: variant.sku, stock: variant.stock });
      }
    });
  });

  res.json({ success: true, data: { products, totalStock, lowStock } });
});

module.exports = { apply, me, dashboard };