const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../users/user.model");
const Order = require("../customers/orders/order.model");
const Shipment = require("../customers/tracking/shipment.model");
const env = require("../../config/env");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const { qrPayload } = require("../customers/tracking/tracking.rules");

const safePartner = user => ({
  _id: user._id, firstName: user.firstName, lastName: user.lastName,
  email: user.email, phone: user.phone, isActive: user.isActive,
  createdAt: user.createdAt
});

const createPartner = asyncHandler(async (req, res) => {
  const { firstName, lastName = "", email, phone = "", password } = req.validated.body;
  const normalizedEmail = email.toLowerCase();
  if (await User.exists({ email: normalizedEmail })) throw new ApiError(409, "An account with this email already exists");
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  const user = await User.create({ firstName, lastName, email: normalizedEmail, phone, passwordHash, role: "delivery", isActive: true });
  res.status(201).json({ success: true, message: "Delivery partner created", data: { partner: safePartner(user) } });
});

const listPartners = asyncHandler(async (req, res) => {
  const partners = await User.find({ role: "delivery" }).sort({ createdAt: -1 }).lean();
  const ids = partners.map(p => p._id);
  const counts = await Shipment.aggregate([
    { $match: { assignedTo: { $in: ids }, type: "forward" } },
    { $group: { _id: "$assignedTo", total: { $sum: 1 }, active: { $sum: { $cond: [{ $in: ["$status", ["packed", "picked_up", "in_transit", "out_for_delivery", "delivery_failed"]] }, 1, 0] } } } }
  ]);
  const byId = new Map(counts.map(c => [String(c._id), c]));
  res.json({ success: true, results: partners.length, data: { partners: partners.map(p => ({ ...safePartner(p), shipments: byId.get(String(p._id)) || { total: 0, active: 0 } })) } });
});

const updatePartnerStatus = asyncHandler(async (req, res) => {
  const partner = await User.findOne({ _id: req.params.partnerId, role: "delivery" });
  if (!partner) throw new ApiError(404, "Delivery partner not found");
  partner.isActive = req.validated.body.isActive;
  if (!partner.isActive) { partner.tokenVersion += 1; partner.refreshSessions = []; }
  await partner.save();
  res.json({ success: true, message: partner.isActive ? "Delivery partner activated" : "Delivery partner suspended", data: { partner: safePartner(partner) } });
});

const assignShipment = asyncHandler(async (req, res) => {
  const { deliveryPartnerId } = req.validated.body;
  const partner = await User.findOne({ _id: deliveryPartnerId, role: "delivery", isActive: true });
  if (!partner) throw new ApiError(404, "Active delivery partner not found");
  const shipment = await Shipment.findOne({ _id: req.params.shipmentId, type: "forward" });
  if (!shipment) throw new ApiError(404, "Forward shipment not found");
  if (shipment.status !== "packed") throw new ApiError(409, "Only packed shipments can be assigned");
  if (shipment.assignedTo && String(shipment.assignedTo) !== String(partner._id)) throw new ApiError(409, "Shipment is already assigned; unassign it before reassignment");
  shipment.assignedTo = partner._id;
  shipment.assignedAt = new Date();
  shipment.assignedBy = req.user._id;
  await shipment.save();
  res.json({ success: true, message: "Shipment assigned to delivery partner", data: { trackingNumber: shipment.trackingNumber, shipmentStatus: shipment.status, assignedTo: safePartner(partner), assignedAt: shipment.assignedAt } });
});

const unassignShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({ _id: req.params.shipmentId, type: "forward" });
  if (!shipment) throw new ApiError(404, "Forward shipment not found");
  if (["picked_up", "in_transit", "out_for_delivery", "delivered"].includes(shipment.status)) throw new ApiError(409, "Shipment cannot be unassigned after courier pickup");
  shipment.assignedTo = null; shipment.assignedAt = null; shipment.assignedBy = null;
  await shipment.save();
  res.json({ success: true, message: "Shipment unassigned", data: { trackingNumber: shipment.trackingNumber } });
});

const listUnassigned = asyncHandler(async (_req, res) => {
  const shipments = await Shipment.find({ type: "forward", status: "packed", assignedTo: null }).sort({ createdAt: 1 }).populate("order", "orderNumber shippingAddress totalAmount paymentMethod paymentStatus").populate("vendor", "firstName lastName email").lean();
  res.json({ success: true, results: shipments.length, data: { shipments: shipments.map(s => ({ ...s, qr: qrPayload(s.trackingNumber) })) } });
});

const deliveryDashboard = asyncHandler(async (req, res) => {
  const [shipments, counts] = await Promise.all([
    Shipment.find({ assignedTo: req.user._id, type: "forward" }).sort({ updatedAt: -1 }).populate("order", "orderNumber shippingAddress totalAmount paymentMethod paymentStatus orderStatus").populate("vendor", "firstName lastName").lean(),
    Shipment.aggregate([{ $match: { assignedTo: req.user._id, type: "forward" } }, { $group: { _id: "$status", count: { $sum: 1 } } }])
  ]);
  const summary = Object.fromEntries(counts.map(c => [c._id, c.count]));
  res.json({ success: true, data: { summary, shipments: shipments.map(s => ({ ...s, qr: qrPayload(s.trackingNumber) })) } });
});

module.exports = { createPartner, listPartners, updatePartnerStatus, assignShipment, unassignShipment, listUnassigned, deliveryDashboard };
