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

const listMine = asyncHandler(async (req, res) => {
  const seller = await getApprovedSeller(req.user.id);
  const { status, page, limit } = req.validated.query;

  const filter = { seller: seller._id };
  if (status) filter.status = status;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    }
  });
});

const findOwnProduct = async (productId, sellerId) => {
  const product = await Product.findOne({ _id: productId, seller: sellerId });
  if (!product) throw new ApiError(404, "Product not found");
  return product;
};

const getMine = asyncHandler(async (req, res) => {
  const seller = await getApprovedSeller(req.user.id);
  const product = await findOwnProduct(req.validated.params.productId, seller._id);
  res.json({ success: true, data: { product } });
});

const updateMine = asyncHandler(async (req, res) => {
  const seller = await getApprovedSeller(req.user.id);
  const product = await findOwnProduct(req.validated.params.productId, seller._id);
  const { categoryId, ...changes } = req.validated.body;

  if (product.status === "blocked" && changes.status) {
    throw new ApiError(403, "This product is blocked by admin. You cannot change its status");
  }

  if (categoryId) {
    const category = await Category.exists({ _id: categoryId, isActive: true });
    if (!category) throw new ApiError(404, "Category not found");
    changes.category = categoryId;
  }

  // Keep the same variant _id for the same SKU, since carts and orders may refer to it
  if (changes.variants) {
    changes.variants = changes.variants.map((variant) => {
      const old = product.variants.find((item) => item.sku === variant.sku.toUpperCase());
      return old ? { ...variant, _id: old._id } : variant;
    });
  }

  product.set(changes);
  await product.save();

  res.json({ success: true, message: "Product updated", data: { product } });
});

const removeMine = asyncHandler(async (req, res) => {
  const seller = await getApprovedSeller(req.user.id);
  const product = await findOwnProduct(req.validated.params.productId, seller._id);

  if (product.status === "blocked") {
    throw new ApiError(403, "This product is blocked by admin. You cannot delete it");
  }

  await product.deleteOne();
  res.json({ success: true, message: "Product deleted" });
});

const updateStock = asyncHandler(async (req, res) => {
  const seller = await getApprovedSeller(req.user.id);
  const { productId, variantId } = req.validated.params;

  const product = await Product.findOneAndUpdate(
    { _id: productId, seller: seller._id, "variants._id": variantId },
    { $set: { "variants.$.stock": req.validated.body.stock } },
    { new: true }
  );
  if (!product) throw new ApiError(404, "Product or variant not found");

  res.json({ success: true, message: "Stock updated", data: { product } });
});

module.exports = { create, listMine, getMine, updateMine, removeMine, updateStock };