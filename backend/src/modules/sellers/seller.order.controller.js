const Order = require("../customers/orders/order.model");
const Shipment = require("../customers/tracking/shipment.model");
const ReturnRequest = require("../customers/returns/return.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const { readQr, qrPayload } = require("../customers/tracking/tracking.rules");
const { recordEvent } = require("../customers/tracking/tracking.service");

const listOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const filter = { "items.seller": req.user._id };
  if (req.query.status) filter.orderStatus = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Order.countDocuments(filter)
  ]);
  const ids = orders.map(o => o._id);
  const shipments = await Shipment.find({ order: { $in: ids }, vendor: req.user._id, type: "forward" }).lean();
  const byOrder = new Map(shipments.map(s => [String(s.order), s]));
  const result = orders.map(order => ({
    ...order,
    items: order.items.filter(item => String(item.seller) === String(req.user._id)),
    sellerShipment: byOrder.has(String(order._id)) ? { ...byOrder.get(String(order._id)), qr: qrPayload(byOrder.get(String(order._id)).trackingNumber) } : null
  }));
  res.json({ success: true, results: result.length, data: { orders: result, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } });
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.orderId, "items.seller": req.user._id }).lean();
  if (!order) throw new ApiError(404, "Order not found");
  const shipment = await Shipment.findOne({ order: order._id, vendor: req.user._id, type: "forward" }).lean();
  res.json({ success: true, data: {
    order: { ...order, items: order.items.filter(item => String(item.seller) === String(req.user._id)) },
    shipment: shipment ? { ...shipment, qr: qrPayload(shipment.trackingNumber) } : null
  } });
});

const scanShipment = asyncHandler(async (req, res) => {
  const { qr, eventId, location = "", note = "" } = req.validated.body;
  const trackingNumber = readQr(qr);
  const shipment = await Shipment.findOne({ trackingNumber, type: "forward", vendor: req.user._id });
  if (!shipment) throw new ApiError(404, "Shipment not found for this seller");
  const result = await recordEvent(trackingNumber, {
    eventId: `seller-pack:${eventId}`,
    status: "packed",
    location,
    note: note || "Parcel packed and verified by seller",
    source: "qr_scan",
    scannedBy: req.user._id,
    occurredAt: new Date()
  });
  res.json({ success: true, message: result.duplicate ? "This scan was already recorded" : "Parcel scanned and marked packed", data: {
    duplicate: result.duplicate, trackingNumber: result.shipment.trackingNumber, shipmentStatus: result.shipment.status
  } });
});

const listReturns = asyncHandler(async (req, res) => {
  const sellerOrders = await Order.find({ "items.seller": req.user._id }).select("_id orderNumber items").lean();
  const orderById = new Map(sellerOrders.map(order => [String(order._id), order]));
  const returns = await ReturnRequest.find({ order: { $in: [...orderById.keys()] } }).sort({ createdAt: -1 }).lean();
  const relevant = [];
  for (const ret of returns) {
    const order = orderById.get(String(ret.order));
    const sellerItemIds = new Set(order.items.filter(i => String(i.seller) === String(req.user._id)).map(i => String(i._id)));
    const items = ret.items.filter(i => sellerItemIds.has(String(i.orderItem)));
    if (items.length) relevant.push({ ...ret, orderNumber: order.orderNumber, items });
  }
  res.json({ success: true, results: relevant.length, data: { returns: relevant } });
});

module.exports = { listOrders, getOrder, scanShipment, listReturns };
