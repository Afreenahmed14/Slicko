const Cart = require("./cart.model");
const Product = require("../products/product.model");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");

const productFields = "name slug brand price compareAtPrice currency images stock isActive seller";
const round = value => Number(value.toFixed(2));

const populateCart = cart => cart.populate([
  { path: "items.product", select: productFields, populate: { path: "seller", select: "name" } },
  { path: "savedItems.product", select: productFields, populate: { path: "seller", select: "name" } }
]);

const toCartItem = entry => {
  const product = entry.product;
  if (!product) return null;
  const image = (product.images || []).find(item => item.isPrimary) || (product.images || [])[0];
  const mrp = Number(product.compareAtPrice || product.price);
  const price = Number(product.price || 0);
  const inStock = Boolean(product.isActive && product.stock >= entry.quantity);
  return {
    id: String(product._id),
    productId: String(product._id),
    name: product.name,
    brand: product.brand || "",
    imageUrl: image?.url || null,
    price,
    mrp,
    discountPercent: mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0,
    quantity: entry.quantity,
    maxQuantity: Math.max(0, Number(product.stock || 0)),
    inStock
  };
};

const serializeCart = cart => {
  const groups = new Map();
  let totalMrp = 0;
  let productTotal = 0;
  let itemCount = 0;

  for (const entry of cart.items || []) {
    const item = toCartItem(entry);
    if (!item) continue;
    const seller = entry.product.seller;
    const sellerId = seller?._id ? String(seller._id) : "unknown";
    if (!groups.has(sellerId)) groups.set(sellerId, {
      sellerId,
      sellerName: seller?.name || "SLICKO Seller",
      items: [],
      delivery: { charge: 0, estimatedDelivery: null, freeDeliveryThreshold: null, amountToFreeDelivery: null }
    });
    groups.get(sellerId).items.push(item);
    if (item.inStock) {
      totalMrp += item.mrp * item.quantity;
      productTotal += item.price * item.quantity;
      itemCount += item.quantity;
    }
  }

  const totalMrpRounded = round(totalMrp);
  const productTotalRounded = round(productTotal);
  const deliveryCharges = 0; // Delivery is calculated by the delivery/checkout service.
  const sellers = [...groups.values()];
  const savedForLater = (cart.savedItems || []).map(toCartItem).filter(Boolean);
  const hasPurchasableItems = itemCount > 0;
  const pricing = hasPurchasableItems ? {
    totalMrp: totalMrpRounded,
    productDiscount: round(Math.max(0, totalMrp - productTotal)),
    couponDiscount: 0,
    deliveryCharges,
    otherCharges: 0,
    payable: round(productTotal + deliveryCharges),
    totalSavings: round(Math.max(0, totalMrp - productTotal))
  } : null;

  return {
    id: String(cart._id),
    currency: "INR",
    sellers,
    savedForLater,
    coupon: null,
    pricing,
    itemCount,
    // Compatibility fields for older clients and checkout code.
    items: sellers.flatMap(group => group.items),
    totalItems: itemCount,
    subtotal: productTotalRounded,
    deliveryFee: deliveryCharges,
    total: round(productTotal + deliveryCharges),
    updatedAt: cart.updatedAt
  };
};

const getOrCreateCart = async userId => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [], savedItems: [] });
  return cart;
};

const sendCart = async (res, cart, status = 200, message) => {
  await populateCart(cart);
  const payload = { success: true, data: { cart: serializeCart(cart) } };
  if (message) payload.message = message;
  return res.status(status).json(payload);
};

const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  return sendCart(res, cart);
});

const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.validated.body;
  const product = await Product.findOne({ _id: productId, isActive: true }).select("stock");
  if (!product) throw new ApiError(404, "Product not found or unavailable");
  if (product.stock < 1) throw new ApiError(400, "Product is out of stock");

  const cart = await getOrCreateCart(req.user._id);
  const savedIndex = cart.savedItems.findIndex(item => String(item.product) === productId);
  if (savedIndex >= 0) cart.savedItems.splice(savedIndex, 1);
  const existing = cart.items.find(item => String(item.product) === productId);
  const nextQuantity = (existing?.quantity || 0) + quantity;
  if (nextQuantity > product.stock) throw new ApiError(400, `Only ${product.stock} item(s) available in stock`);
  if (existing) existing.quantity = nextQuantity;
  else cart.items.push({ product: productId, quantity });
  await cart.save();
  return sendCart(res, cart, 200, "Product added to cart");
});

const updateItem = asyncHandler(async (req, res) => {
  const { productId } = req.validated.params;
  const { quantity } = req.validated.body;
  const product = await Product.findOne({ _id: productId, isActive: true }).select("stock");
  if (!product) throw new ApiError(404, "Product not found or unavailable");
  if (quantity > product.stock) throw new ApiError(400, `Only ${product.stock} item(s) available in stock`);
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found");
  const item = cart.items.find(entry => String(entry.product) === productId);
  if (!item) throw new ApiError(404, "Product not found in cart");
  item.quantity = quantity;
  await cart.save();
  return sendCart(res, cart, 200, "Cart quantity updated");
});

const removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.validated.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found");
  const before = cart.items.length;
  cart.items = cart.items.filter(item => String(item.product) !== productId);
  if (cart.items.length === before) throw new ApiError(404, "Product not found in cart");
  await cart.save();
  return sendCart(res, cart, 200, "Product removed from cart");
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  return sendCart(res, cart, 200, "Cart cleared");
});

const saveForLater = asyncHandler(async (req, res) => {
  const { productId } = req.validated.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found");
  const index = cart.items.findIndex(item => String(item.product) === productId);
  if (index < 0) throw new ApiError(404, "Product not found in cart");
  const [item] = cart.items.splice(index, 1);
  const saved = cart.savedItems.find(entry => String(entry.product) === productId);
  if (saved) saved.quantity = item.quantity;
  else cart.savedItems.push(item);
  await cart.save();
  return sendCart(res, cart, 200, "Item saved for later");
});

const moveToCart = asyncHandler(async (req, res) => {
  const { productId } = req.validated.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found");
  const index = cart.savedItems.findIndex(item => String(item.product) === productId);
  if (index < 0) throw new ApiError(404, "Saved item not found");
  const saved = cart.savedItems[index];
  const product = await Product.findOne({ _id: productId, isActive: true }).select("stock");
  if (!product || product.stock < 1) throw new ApiError(400, "This product is currently unavailable");
  const existing = cart.items.find(item => String(item.product) === productId);
  const nextQuantity = (existing?.quantity || 0) + saved.quantity;
  if (nextQuantity > product.stock) throw new ApiError(400, `Only ${product.stock} item(s) available in stock`);
  if (existing) existing.quantity = nextQuantity;
  else cart.items.push({ product: productId, quantity: saved.quantity });
  cart.savedItems.splice(index, 1);
  await cart.save();
  return sendCart(res, cart, 200, "Item moved to cart");
});

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, saveForLater, moveToCart };
