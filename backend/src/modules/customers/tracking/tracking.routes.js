const router = require("express").Router();
const { z } = require("zod");
const Order = require("../orders/order.model");
const Shipment = require("./shipment.model");
const ReturnRequest = require("../returns/return.model");
const validate = require("../../../middleware/validate");
const { protect, authorize } = require("../../../middleware/auth");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");
const { qrPayload, readQr } = require("./tracking.rules");
const { ensureForwardShipments, ensureShipment, recordEvent } = require("./tracking.service");

const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");
const checkpoint = {
  eventId: z.string().trim().min(8).max(100),
  status: z.enum(["picked_up", "in_transit", "out_for_delivery", "delivery_failed", "delivered"]),
  location: z.string().trim().min(2).max(120),
  note: z.string().trim().max(300).default("")
};
const scanSchema = z.object({ body: z.object({ qr: z.string().max(200), ...checkpoint }) });

const publicShipment = s => ({
  trackingNumber: s.trackingNumber,
  type: s.type,
  vendorId: s.vendor ? String(s.vendor) : null,
  status: s.status,
  qr: qrPayload(s.trackingNumber),
  timeline: s.events.map(e => ({ status: e.status, location: e.location, note: e.note, occurredAt: e.occurredAt }))
});

router.get("/orders/:orderId", protect, authorize("customer"), validate(z.object({ params: z.object({ orderId: id }) })),
  asyncHandler(async (req, res) => {
    const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id });
    if (!order) throw new ApiError(404, "Order not found");
    if (["pending_payment", "cancelled"].includes(order.orderStatus)) {
      return res.json({ success: true, data: { orderStatus: order.orderStatus, shipment: null, shipments: [] } });
    }

    let shipments = await Shipment.find({ order: order._id, type: "forward" }).sort({ createdAt: 1 });
    if (!shipments.length && ["confirmed", "processing"].includes(order.orderStatus)) {
      shipments = await ensureForwardShipments(order);
    } else if (!shipments.length) {
      // Backward compatibility for historical orders created before vendor-level shipments.
      const legacy = await ensureShipment({ order: order._id, user: order.user, type: "forward" });
      shipments = [legacy];
    }

    const visible = shipments.map(publicShipment);
    res.json({
      success: true,
      data: {
        orderStatus: order.orderStatus,
        shipments: visible,
        // Retain the singular field for existing clients; new clients should use `shipments`.
        shipment: visible.length === 1 ? visible[0] : null
      }
    });
  }));

router.get("/returns/:returnId", protect, authorize("customer"), validate(z.object({ params: z.object({ returnId: id }) })),
  asyncHandler(async (req, res) => {
    const ret = await ReturnRequest.findOne({ _id: req.params.returnId, user: req.user._id });
    if (!ret) throw new ApiError(404, "Return request not found");
    if (["requested", "rejected", "closed"].includes(ret.status)) {
      return res.json({ success: true, data: { returnStatus: ret.status, shipment: null, shipments: [] } });
    }

    const order = await Order.findById(ret.order);
    if (!order) throw new ApiError(404, "Order not found");
    const selectedIds = new Set(ret.items.map(i => String(i.orderItem)));
    const vendors = [...new Map(order.items
      .filter(item => selectedIds.has(String(item._id)))
      .map(item => [String(item.seller), item.seller])).values()];
    const shipments = [];
    for (const vendor of vendors) {
      shipments.push(await ensureShipment({
        order: ret.order, user: ret.user, type: "return", returnRequest: ret._id, vendor
      }));
    }
    const visible = shipments.map(publicShipment);
    res.json({
      success: true,
      data: {
        returnStatus: ret.status,
        shipments: visible,
        shipment: visible.length === 1 ? visible[0] : null
      }
    });
  }));

// Only delivery-role accounts can turn a QR scan into a status change.
// Courier webhook integrations use their separately signed endpoint.
router.post("/scan", protect, authorize("delivery"), validate(scanSchema), asyncHandler(async (req, res) => {
  const { qr, eventId, status, location, note } = req.validated.body;
  const trackingNumber = readQr(qr);
  const assignedShipment = await Shipment.findOne({ trackingNumber, type: "forward", assignedTo: req.user._id });
  if (!assignedShipment) throw new ApiError(404, "Shipment is not assigned to this delivery partner");
  const { shipment, duplicate } = await recordEvent(trackingNumber,
    { eventId: `scan:${eventId}`, status, location, note, source: "qr_scan", scannedBy: req.user._id, occurredAt: new Date() });
  res.json({ success: true, data: { duplicate, status: shipment.status, trackingNumber: shipment.trackingNumber } });
}));

module.exports = router;
module.exports.checkpoint = checkpoint;
