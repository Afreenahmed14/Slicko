
const Cart = require("./cart.model");
const Product = require("../products/product.model");
const env = require("../../../config/env");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");

const productFields = "name slug price compareAtPrice currency images stock isActive";

const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate("items.product", productFields);

  if (!cart) {
    return res.json({
      success: true,
      data: {
        cart: {
          items: [],
          totalItems: 0,
          subtotal: 0,
          currency: "INR"
        }
      }
    });
  }

  let totalItems = 0;
  let subtotal = 0;

  const items = cart.items.map(item => {
    const product = item.product;
    const available = Boolean(
      product &&
      product.isActive &&
      product.stock >= item.quantity
    );

    const itemSubtotal = available
      ? product.price * item.quantity
      : 0;

    if (available) {
      totalItems += item.quantity;
      subtotal += itemSubtotal;
    }

    return {
      product: product || null,
      quantity: item.quantity,
      available,
      itemSubtotal
    };
  });

  subtotal = Number(subtotal.toFixed(2));

  res.json({
    success: true,
    data: {
      cart: {
        _id: cart._id,
        items,
        totalItems,
        subtotal,
        deliveryFee: subtotal > 0 ? env.FLAT_DELIVERY_FEE : 0,
        total: subtotal > 0 ? Number((subtotal + env.FLAT_DELIVERY_FEE).toFixed(2)) : 0,
        currency: "INR",
        updatedAt: cart.updatedAt
      }
    }
  });
});

const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.validated.body;

  const product = await Product.findOne({
    _id: productId,
    isActive: true
  }).select("stock");

  if (!product) {
    throw new ApiError(404, "Product not found or unavailable");
  }

  if (product.stock < 1) {
    throw new ApiError(400, "Product is out of stock");
  }

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = new Cart({
      user: req.user._id,
      items: []
    });
  }

  const existingItem = cart.items.find(
    item => item.product.toString() === productId
  );

  const newQuantity = existingItem
    ? existingItem.quantity + quantity
    : quantity;

  if (newQuantity > product.stock) {
    throw new ApiError(
      400,
      `Only ${product.stock} item(s) available in stock`
    );
  }

  if (existingItem) {
    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({
      product: productId,
      quantity
    });
  }

  await cart.save();

  res.status(200).json({
    success: true,
    message: "Product added to cart",
    data: { cart }
  });
});

const updateItem = asyncHandler(async (req, res) => {
  const { productId } = req.validated.params;
  const { quantity } = req.validated.body;

  const product = await Product.findOne({
    _id: productId,
    isActive: true
  }).select("stock");

  if (!product) {
    throw new ApiError(404, "Product not found or unavailable");
  }

  if (quantity > product.stock) {
    throw new ApiError(
      400,
      `Only ${product.stock} item(s) available in stock`
    );
  }

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, "Cart not found");
  }

  const item = cart.items.find(
    entry => entry.product.toString() === productId
  );

  if (!item) {
    throw new ApiError(404, "Product not found in cart");
  }

  item.quantity = quantity;
  await cart.save();

  res.json({
    success: true,
    message: "Cart quantity updated",
    data: { cart }
  });
});

const removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.validated.params;

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, "Cart not found");
  }

  const existingItem = cart.items.some(
    item => item.product.toString() === productId
  );

  if (!existingItem) {
    throw new ApiError(404, "Product not found in cart");
  }

  cart.items = cart.items.filter(
    item => item.product.toString() !== productId
  );

  await cart.save();

  res.json({
    success: true,
    message: "Product removed from cart",
    data: { cart }
  });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (cart) {
    cart.items = [];
    await cart.save();
  }

  res.json({
    success: true,
    message: "Cart cleared",
    data: {
      cart: {
        items: [],
        totalItems: 0,
        subtotal: 0,
        currency: "INR"
      }
    }
  });
});

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart
};
