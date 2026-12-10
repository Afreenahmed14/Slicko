const crypto = require("crypto");
const Product = require("./product.model");
const Seller = require("../sellers/seller.model");
const Category = require("../categories/category.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

// Only approved sellers can manage products
const getApprovedSeller = async (userId) => {
  const seller = await Seller.findOne({ user: userId });
  if (!seller || seller.status !== "approved") {
    throw new ApiError(403, "Only approved sellers can manage products");
  }
  return seller;
};

// "Cotton T-Shirt" -> "cotton-t-shirt-a1b2c3"
const makeSlug = (name) => {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return [base, crypto.randomBytes(3).toString("hex")].filter(Boolean).join("-");
};

const create = asyncHandler(async (req, res) => {
  const seller = await getApprovedSeller(req.user.id);
  const { categoryId, ...details } = req.validated.body;

  const category = await Category.exists({ _id: categoryId, isActive: true });
  if (!category) throw new ApiError(404, "Category not found");

  const product = await Product.create({
    ...details,
    seller: seller._id,
    category: categoryId,
    slug: makeSlug(details.name)
  });

  res.status(201).json({ success: true, message: "Product created", data: { product } });
});

module.exports = { create };