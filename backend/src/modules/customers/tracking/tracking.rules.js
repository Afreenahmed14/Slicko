const crypto = require("crypto");
const env = require("../../../config/env");
const ApiError = require("../../../utils/apiError");
const { safeEqual, hmac } = require("../../../utils/crypto");

const TRANSITIONS = {
  created: ["packed", "picked_up"],
  packed: ["picked_up"],
  picked_up: ["in_transit", "out_for_delivery"],
  in_transit: ["in_transit", "out_for_delivery"],
  out_for_delivery: ["delivered", "delivery_failed"],
  delivery_failed: ["in_transit", "out_for_delivery"],
  delivered: [],
  cancelled: []
};

const qrSecret = () => env.QR_SIGNING_SECRET || hmac(env.JWT_ACCESS_SECRET, "slicko-qr");
const newTrackingNumber = () => `SLT${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
const qrPayload = trackingNumber => `SLICKO.${trackingNumber}.${hmac(qrSecret(), trackingNumber)}`;

function readQr(value) {
  const [prefix, trackingNumber, signature, extra] = String(value).split(".");
  if (prefix !== "SLICKO" || extra !== undefined || !trackingNumber || !safeEqual(signature, hmac(qrSecret(), trackingNumber))) {
    throw new ApiError(400, "Invalid shipment QR code");
  }
  return trackingNumber;
}

// Returns "duplicate" (ignore), or "apply". Throws when the event is not allowed.
function checkEvent(shipment, event, now = new Date()) {
  if (shipment.events.some(e => e.eventId === event.eventId)) return "duplicate";
  const last = shipment.events[shipment.events.length - 1];
  if (last && last.status === event.status && (last.location || "").toLowerCase() === (event.location || "").toLowerCase()) return "duplicate";
  if (!TRANSITIONS[shipment.status]?.includes(event.status)) {
    throw new ApiError(409, `Shipment cannot move from ${shipment.status} to ${event.status}`);
  }
  if (event.occurredAt.getTime() > now.getTime() + 5 * 60 * 1000) throw new ApiError(400, "Event time is in the future");
  if (last && event.occurredAt < last.occurredAt) throw new ApiError(409, "Event is older than the latest checkpoint");
  return "apply";
}

module.exports = { TRANSITIONS, newTrackingNumber, qrPayload, readQr, checkEvent };
