const Product = require("../customers/products/product.model");
const Order = require("../customers/orders/order.model");
const Shipment = require("../customers/tracking/shipment.model");
const asyncHandler = require("../../utils/asyncHandler");

const dashboard = asyncHandler(async (req, res) => {
  const sellerId = req.user._id;
  const [productStats, orderStats, recentOrders, lowStock, shipmentStats] = await Promise.all([
    Product.aggregate([
      { $match: { seller: sellerId } },
      { $group: { _id: null, total: { $sum: 1 }, active: { $sum: { $cond: ["$isActive", 1, 0] } }, units: { $sum: "$stock" }, lowStock: { $sum: { $cond: [{ $lte: ["$stock", 5] }, 1, 0] } } } }
    ]),
    Order.aggregate([
      { $match: { "items.seller": sellerId, orderStatus: { $nin: ["cancelled", "pending_payment"] } } },
      { $unwind: "$items" },
      { $match: { "items.seller": sellerId } },
      { $group: {
        _id: null,
        orderCount: { $addToSet: "$_id" },
        grossSales: { $sum: "$items.lineTotal" },
        deliveredSales: { $sum: { $cond: [{ $eq: ["$orderStatus", "delivered"] }, "$items.lineTotal", 0] } },
        pendingOrders: { $sum: { $cond: [{ $in: ["$orderStatus", ["confirmed", "processing", "pending_payment"]] }, 1, 0] } }
      } }
    ]),
    Order.find({ "items.seller": sellerId }).sort({ createdAt: -1 }).limit(5).select("orderNumber orderStatus paymentStatus totalAmount createdAt").lean(),
    Product.find({ seller: sellerId, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(10).select("name sku stock isActive").lean(),
    Shipment.aggregate([{ $match: { vendor: sellerId, type: "forward" } }, { $group: { _id: "$status", count: { $sum: 1 } } }])
  ]);
  const p = productStats[0] || { total: 0, active: 0, units: 0, lowStock: 0 };
  const o = orderStats[0] || { orderCount: [], grossSales: 0, deliveredSales: 0, pendingOrders: 0 };
  res.json({ success: true, data: {
    products: { total: p.total, active: p.active, inactive: p.total - p.active, unitsInStock: p.units, lowStockCount: p.lowStock },
    orders: { total: o.orderCount.length, pendingLineItems: o.pendingOrders },
    sales: { gross: Number(o.grossSales.toFixed(2)), delivered: Number(o.deliveredSales.toFixed(2)), currency: "INR" },
    shipments: Object.fromEntries(shipmentStats.map(s => [s._id, s.count])),
    lowStockProducts: lowStock,
    recentOrders
  } });
});
module.exports = { dashboard };
