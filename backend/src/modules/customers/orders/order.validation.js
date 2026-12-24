const { z } = require("zod");
const { address } = require("../../users/user.validation");
const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");
const deliveryInstructions = z.object({
  presets: z.array(z.enum(["call_before", "leave_at_door", "security_reception"])).max(3).default([]),
  custom: z.string().trim().max(300).optional()
});
const checkoutRequest = z.object({ body: z.object({
  addressId: id,
  deliveryInstructions: deliveryInstructions.optional()
}) });
const placeOrder = z.object({ body: z.object({
  addressId: id.optional(),
  address: address.optional(),
  saveAddress: z.boolean().default(false),
  deliveryInstructions: deliveryInstructions.optional(),
  paymentMethod: z.enum(["cod", "online"])
}).refine(b => Boolean(b.addressId) !== Boolean(b.address), "Provide either addressId or address") });
const orderId = z.object({ params: z.object({ orderId: id }) });
const adminStatus = z.object({ params: z.object({ orderId: id }), body: z.object({
  orderStatus: z.enum(["confirmed", "processing", "shipped", "delivered", "cancelled"])
}) });
const cancelOrder = z.object({ params: z.object({ orderId: id }), body: z.object({
  reason: z.string().trim().min(3).max(500)
}) });
module.exports = { checkoutRequest, placeOrder, orderId, cancelOrder, adminStatus };
