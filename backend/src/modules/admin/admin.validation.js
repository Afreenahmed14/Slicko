const { z } = require("zod");

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

module.exports = {
  listSellers: z.object({
    query: z.object({
      status: z.enum(["pending", "approved", "rejected", "suspended"]).optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(10)
    })
  }),
  sellerId: z.object({
    params: z.object({ sellerId: objectId })
  }),
  reject: z.object({
    params: z.object({ sellerId: objectId }),
    body: z.object({
      reason: z.string().trim().min(3).max(500)
    })
  }),
  block: z.object({
    params: z.object({ productId: objectId }),
    body: z.object({
      reason: z.string().trim().min(3).max(500)
    })
  })
};