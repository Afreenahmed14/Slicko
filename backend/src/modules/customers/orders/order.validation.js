const { z } = require("zod");
const { address } = require("../../users/user.validation");
const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");
const placeOrder = z.object({ body: z.object({
  addressId: id.optional(),
  address: address.optional(),
  saveAddress: z.boolean().default(false),
  paymentMethod: z.enum(["cod", "online"])
}).refine(b => Boolean(b.addressId) !== Boolean(b.address), "Provide either addressId or address") });
const orderId = z.object({ params: z.object({ orderId: id }) });
const adminStatus = z.object({ params: z.object({ orderId: id }), body: z.object({
  orderStatus: z.enum(["confirmed", "processing", "shipped", "delivered", "cancelled"])
}) });
const cancelOrder = z.object({ params: z.object({ orderId: id }), body: z.object({
  reason: z.string().trim().min(3).max(500)
}) });
module.exports = { placeOrder, orderId, cancelOrder, adminStatus };
