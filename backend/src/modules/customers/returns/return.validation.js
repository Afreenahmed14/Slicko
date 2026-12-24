const { z } = require("zod");
const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");
const create = z.object({ params: z.object({ orderId: id }), body: z.object({
  reason: z.string().trim().min(5).max(1000),
  customerNote: z.string().trim().max(1000).optional().default(""),
  items: z.array(z.object({ orderItemId: id, quantity: z.coerce.number().int().min(1).max(100) })).min(1)
}) });
const returnId = z.object({ params: z.object({ returnId: id }) });
const review = z.object({ params: z.object({ returnId: id }), body: z.object({
  decision: z.enum(["approve", "reject"]), adminNote: z.string().trim().max(1000).optional().default("")
}) });
const refund = z.object({ params: z.object({ returnId: id }), body: z.object({
  status: z.enum(["refund_initiated", "refunded"]),
  refundAmount: z.coerce.number().min(0),
  refundReference: z.string().trim().max(200).optional().default("")
}) });
const orderId = z.object({ params: z.object({ orderId: id }) });
module.exports = { orderId, create, returnId, review, refund };
