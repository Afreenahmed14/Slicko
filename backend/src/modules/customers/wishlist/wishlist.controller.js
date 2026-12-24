
const Wishlist = require("./wishlist.model");
const Product = require("../products/product.model");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");

const productFields =
  "name slug price compareAtPrice currency images stock isActive";

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({
    user: req.user._id
  }).populate("products", productFields);

  const products = wishlist
    ? wishlist.products.filter(
        product => product && product.isActive
      )
    : [];

  res.json({
    success: true,
    data: {
      wishlist: {
        _id: wishlist?._id || null,
        products,
        totalItems: products.length,
        updatedAt: wishlist?.updatedAt || null
      }
    }
  });
});

const addItem = asyncHandler(async (req, res) => {
  const { productId } = req.validated.body;

  const product = await Product.findOne({
    _id: productId,
    isActive: true
  }).select("_id");

  if (!product) {
    throw new ApiError(404, "Product not found or unavailable");
  }

  let wishlist = await Wishlist.findOne({
    user: req.user._id
  });

  if (!wishlist) {
    wishlist = new Wishlist({
      user: req.user._id,
      products: []
    });
  }

  const alreadyExists = wishlist.products.some(
    id => id.toString() === productId
  );

  if (alreadyExists) {
    throw new ApiError(409, "Product is already in wishlist");
  }

  wishlist.products.push(productId);
  await wishlist.save();

  res.status(200).json({
    success: true,
    message: "Product added to wishlist",
    data: { wishlist }
  });
});

const removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.validated.params;

  const wishlist = await Wishlist.findOne({
    user: req.user._id
  });

  if (!wishlist) {
    throw new ApiError(404, "Wishlist not found");
  }

  const exists = wishlist.products.some(
    id => id.toString() === productId
  );

  if (!exists) {
    throw new ApiError(404, "Product not found in wishlist");
  }

  wishlist.products = wishlist.products.filter(
    id => id.toString() !== productId
  );

  await wishlist.save();

  res.json({
    success: true,
    message: "Product removed from wishlist",
    data: { wishlist }
  });
});

const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({
    user: req.user._id
  });

  if (wishlist) {
    wishlist.products = [];
    await wishlist.save();
  }

  res.json({
    success: true,
    message: "Wishlist cleared",
    data: {
      wishlist: {
        products: [],
        totalItems: 0
      }
    }
  });
});

module.exports = {
  getWishlist,
  addItem,
  removeItem,
  clearWishlist
};

