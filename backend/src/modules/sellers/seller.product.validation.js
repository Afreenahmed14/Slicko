const { z } = require("zod");
const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");
const fields = {
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().max(5000).optional(),
  brand: z.string().trim().max(100).optional(),
  category: objectId,
  price: z.coerce.number().min(0),
  compareAtPrice: z.union([z.coerce.number().min(0), z.null()]).optional(),
  stock: z.coerce.number().int().min(0),
  sku: z.string().trim().max(80).optional(),
  tags: z.union([z.array(z.string().trim().max(40)), z.string()]).optional(),
  isActive: z.coerce.boolean().optional()
};
const create = z.object({ body: z.object(fields), params: z.object({}), query: z.object({}) });
const update = z.object({
  body: z.object(Object.fromEntries(Object.entries(fields).map(([key, schema]) => [key, schema.optional()])))
    .refine(value => Object.keys(value).length > 0, "At least one field is required"),
  params: z.object({ productId: objectId }), query: z.object({})
});
const productId = z.object({ body: z.object({}), params: z.object({ productId: objectId }), query: z.object({}) });
const deleteImage = z.object({
  body: z.object({ publicId: z.string().trim().min(1) }),
  params: z.object({ productId: objectId }), query: z.object({})
});
module.exports = { create, update, productId, deleteImage };
