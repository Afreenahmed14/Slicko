const mongoose = require("mongoose");
const crypto = require("crypto");
const Order = require("./order.model");
const Cart = require("../cart/cart.model");
// const Product = require("../products/product.model");
const Product = require("../products/product.model");
const User = require("../../users/user.model");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");
const env = require("../../../config/env");
const razorpay = require("../payments/razorpay");
const Shipment = require("../tracking/shipment.model");
const { ensureForwardShipments } = require("../tracking/tracking.service");

const placeOrder = asyncHandler(async (req, res) => {
  const { paymentMethod, addressId, address: typedAddress, saveAddress, deliveryInstructions } = req.validated.body;
  if (paymentMethod === "online" && !razorpay.isConfigured()) {
    throw new ApiError(503, "Online payment is not available yet. Please choose cash on delivery.");
  }
  const clientRequestId = req.get("idempotency-key")?.slice(0, 100) || undefined;
  if (clientRequestId) {
    const previous = await Order.findOne({ user: req.user._id, clientRequestId });
    if (previous) return res.json({ success: true, message: "Order already placed", data: { order: previous } });
  }
  const session = await mongoose.startSession();
  let created;
  try {
    await session.withTransaction(async () => {
      const user = await User.findById(req.user._id).session(session);
      const address = typedAddress || user?.addresses.id(addressId);
      if (!address) throw new ApiError(400, "Select a valid saved delivery address");
      if (typedAddress && saveAddress) {
        user.addresses.push({ ...typedAddress, isDefault: user.addresses.length === 0 });
        await user.save({ session });
      }

      const cart = await Cart.findOne({ user: req.user._id }).session(session);
      if (!cart || !cart.items.length) throw new ApiError(400, "Your cart is empty");

      const ids = cart.items.map(i => i.product);
      const products = await Product.find({ _id: { $in: ids }, isActive: true }).session(session);
      const byId = new Map(products.map(p => [String(p._id), p]));
      const orderItems = [];
      let subtotal = 0;

      for (const cartItem of cart.items) {
        const product = byId.get(String(cartItem.product));
        if (!product) throw new ApiError(409, "A product in your cart is no longer available");
        if (product.stock < cartItem.quantity) throw new ApiError(409, `${product.name}: only ${product.stock} item(s) remain`);
        const lineTotal = Number((product.price * cartItem.quantity).toFixed(2));
        subtotal += lineTotal;
        const primary = product.images.find(i => i.isPrimary) || product.images[0];
        orderItems.push({
          product: product._id, seller: product.seller, productName: product.name,
          slug: product.slug, sku: product.sku, image: primary?.url || "",
          unitPrice: product.price, mrp: Number(product.compareAtPrice || product.price), quantity: cartItem.quantity, lineTotal
        });
      }

      // Conditional stock decrement prevents overselling when two customers check out together.
      for (const item of orderItems) {
        const updated = await Product.findOneAndUpdate(
          { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true, session }
        );
        if (!updated) throw new ApiError(409, `${item.productName} no longer has sufficient stock`);
      }

      subtotal = Number(subtotal.toFixed(2));
      const deliveryFee = Number(env.FLAT_DELIVERY_FEE);
      created = (await Order.create([{
        orderNumber: `SLK-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
        user: req.user._id, items: orderItems,
        shippingAddress: {
          label: address.label, fullName: address.fullName, phone: address.phone,
          line1: address.line1, line2: address.line2, landmark: address.landmark,
          city: address.city, state: address.state, postalCode: address.postalCode, country: address.country
        },
        deliveryInstructions: {
          presets: deliveryInstructions?.presets || [],
          custom: deliveryInstructions?.custom || ""
        },
        subtotal, deliveryFee, totalAmount: Number((subtotal + deliveryFee).toFixed(2)),
        paymentMethod, paymentStatus: "pending", clientRequestId,
        orderStatus: paymentMethod === "cod" ? "confirmed" : "pending_payment"
      }], { session }))[0];

      cart.items = [];
      await cart.save({ session });
      await ensureForwardShipments(created, session);
    });
  } finally {
    await session.endSession();
  }
  res.status(201).json({
    success: true,
    message: req.validated.body.paymentMethod === "online"
      ? "Order created. Complete the payment to confirm it."
      : "COD order placed successfully",
    data: { order: created }
  });
});

const listMyOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments({ user: req.user._id })
  ]);
  res.json({ success: true, data: { orders, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } });
});

const getMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.validated.params.orderId, user: req.user._id });
  if (!order) throw new ApiError(404, "Order not found");
  res.json({ success: true, data: { order } });
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      order = await Order.findOne({ _id: req.validated.params.orderId, user: req.user._id }).session(session);
      if (!order) throw new ApiError(404, "Order not found");
      if (!["pending_payment", "confirmed", "processing"].includes(order.orderStatus)) {
        throw new ApiError(409, "This order can no longer be cancelled");
      }
      if (order.paymentStatus === "paid") {
        throw new ApiError(409, "Paid orders require the payment/refund workflow; contact support for cancellation");
      }
      for (const item of order.items) {
        if (item.product) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }, { session });
      }
      order.orderStatus = "cancelled";
      order.cancelledAt = new Date();
      order.cancellationReason = req.validated.body.reason;
      await order.save({ session });
      await Shipment.updateMany({ order: order._id, type: "forward", status: "created" }, { $set: { status: "cancelled" } }, { session });
    });
  } finally { await session.endSession(); }
  res.json({ success: true, message: "Order cancelled", data: { order } });
});


const adminUpdateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.validated.params.orderId);
  if (!order) throw new ApiError(404, "Order not found");
  const next = req.validated.body.orderStatus;
  const allowed = {
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: []
  };
  if (!allowed[order.orderStatus]?.includes(next)) {
    throw new ApiError(409, `Cannot change order status from ${order.orderStatus} to ${next}`);
  }
  if (next === "cancelled") {
    if (order.paymentStatus === "paid") throw new ApiError(409, "Paid orders must go through the refund workflow");
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        for (const item of order.items) {
          if (item.product) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }, { session });
        }
        order.orderStatus = "cancelled";
        order.cancelledAt = new Date();
        await order.save({ session });
      });
    } finally { await session.endSession(); }
  } else {
    order.orderStatus = next;
    if (next === "delivered") order.deliveredAt = new Date();
    await order.save();
  }
  res.json({ success: true, message: "Order status updated", data: { order } });
});

const checkoutSummary = asyncHandler(async (req, res) => {
  const { addressId } = req.validated.body;
  const user = await User.findById(req.user._id);
  const address = user?.addresses.id(addressId);
  if (!address) throw new ApiError(400, "Select a valid saved delivery address");

  const cart = await Cart.findOne({ user: req.user._id }).populate({
    path: "items.product",
    select: "name slug brand price compareAtPrice currency images stock isActive seller",
    populate: { path: "seller", select: "name" }
  });
  const entries = cart?.items || [];
  if (!entries.length) throw new ApiError(400, "Your cart is empty");

  const sellers = new Map();
  let totalMrp = 0, productTotal = 0;
  for (const entry of entries) {
    const product = entry.product;
    if (!product || !product.isActive || product.stock < entry.quantity) continue;
    const seller = product.seller;
    const sellerId = seller?._id ? String(seller._id) : "unknown";
    if (!sellers.has(sellerId)) sellers.set(sellerId, {
      sellerId, sellerName: seller?.name || "SLICKO Seller",
      items: [], delivery: { charge: 0, estimatedDelivery: null, freeDeliveryThreshold: null, amountToFreeDelivery: null }
    });
    const image = (product.images || []).find(i => i.isPrimary) || (product.images || [])[0];
    const mrp = Number(product.compareAtPrice || product.price);
    const price = Number(product.price || 0);
    sellers.get(sellerId).items.push({
      id: String(product._id), productId: String(product._id), name: product.name,
      brand: product.brand || "", imageUrl: image?.url || null, price, mrp,
      discountPercent: mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0,
      quantity: entry.quantity, maxQuantity: Number(product.stock), inStock: true
    });
    totalMrp += mrp * entry.quantity;
    productTotal += price * entry.quantity;
  }
  const hasUnavailable = entries.some(entry => !entry.product || !entry.product.isActive || entry.product.stock < entry.quantity);
  const deliveryCharges = productTotal > 0 ? Number(env.FLAT_DELIVERY_FEE) : 0;
  const pricing = {
    totalMrp: Number(totalMrp.toFixed(2)),
    productDiscount: Number(Math.max(0, totalMrp - productTotal).toFixed(2)),
    couponDiscount: 0, deliveryCharges, otherCharges: 0,
    payable: Number((productTotal + deliveryCharges).toFixed(2)),
    totalSavings: Number(Math.max(0, totalMrp - productTotal).toFixed(2))
  };
  res.json({ success: true, data: {
    address: {
      id: String(address._id), fullName: address.fullName, mobile: address.phone,
      pincode: address.postalCode, houseNo: address.line1, street: address.line2 || "",
      landmark: address.landmark || null, city: address.city, state: address.state,
      type: (address.label || "home").toLowerCase(), isDefault: Boolean(address.isDefault)
    },
    sellers: [...sellers.values()], coupon: null, pricing, currency: "INR",
    codEligible: !hasUnavailable && entries.length > 0,
    codUnavailableReason: hasUnavailable ? "One or more products are unavailable or have insufficient stock." : null,
    canCheckout: !hasUnavailable
  } });
});

const validateCheckout = asyncHandler(async (req, res) => {
  const { addressId } = req.validated.body;
  const user = await User.findById(req.user._id).select("addresses");
  if (!user?.addresses.id(addressId)) throw new ApiError(400, "Select a valid saved delivery address");
  const cart = await Cart.findOne({ user: req.user._id });
  const issues = [];
  if (!cart?.items?.length) issues.push({ code: "EMPTY_CART", message: "Your cart is empty" });
  if (cart?.items?.length) {
    const ids = cart.items.map(item => item.product);
    const products = await Product.find({ _id: { $in: ids } }).select("name stock isActive");
    const byId = new Map(products.map(product => [String(product._id), product]));
    for (const item of cart.items) {
      const product = byId.get(String(item.product));
      if (!product || !product.isActive) issues.push({ itemId: String(item.product), code: "UNAVAILABLE", message: "A product is no longer available" });
      else if (product.stock < item.quantity) issues.push({ itemId: String(item.product), code: "INSUFFICIENT_STOCK", message: `${product.name}: only ${product.stock} item(s) remain` });
    }
  }
  res.json({ success: true, data: { valid: issues.length === 0, issues } });
});

const getInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.validated.params.orderId, user: req.user._id });
  if (!order) throw new ApiError(404, "Order not found");
  if (["pending_payment", "cancelled"].includes(order.orderStatus)) throw new ApiError(409, "No invoice is available for this order");
  const { orderNumber, createdAt, shippingAddress, items, subtotal, deliveryFee, totalAmount, currency, paymentMethod, paymentStatus } = order;
  res.json({ success: true, data: { invoice: {
    documentType: "order_summary", note: "This is not a GST tax invoice.",
    orderNumber, issuedFor: createdAt, billTo: shippingAddress,
    lines: items.map(i => ({ name: i.productName, sku: i.sku, quantity: i.quantity, unitPrice: i.unitPrice, lineTotal: i.lineTotal })),
    subtotal, deliveryFee, totalAmount, currency, paymentMethod, paymentStatus
  } } });
});

// module.exports = { checkoutSummary, getInvoice,
//    placeOrder, listMyOrders, getMyOrder, cancelMyOrder, adminUpdateStatus };

module.exports = {
  checkoutSummary,
  validateCheckout,
  getInvoice,
  placeOrder,
  listMyOrders,
  getMyOrder,
  cancelMyOrder,
  adminUpdateStatus
};


