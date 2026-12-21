const { z } = require("zod");

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

const variant = z.object({
  sku: z.string().trim().min(1).max(60),
  size: z.string().trim().max(30).optional(),
  color: z.string().trim().max(30).optional(),
  mrp: z.number().min(0),
  price: z.number().min(0),
  stock: z.number().int().min(0)
}).refine(v => v.price <= v.mrp, { message: "Price cannot be more than MRP", path: ["price"] });

const variants = z
  .array(variant)
  .min(1)
  .max(50)
  .refine(list => new Set(list.map(v => v.sku.toUpperCase())).size === list.length, {
    message: "Each variant needs a different SKU"
  });

const image = z.object({
  url: z.string().trim().url().max(500),
  alt: z.string().trim().max(150).optional()
});

const productBody = z.object({
  categoryId: objectId,
  name: z.string().trim().min(2).max(150),
  brand: z.string().trim().max(80).optional(),
  description: z.string().trim().max(5000).optional(),
  images: z.array(image).max(10).optional(),
  variants,
  status: z.enum(["draft", "active"]).optional()
});

module.exports = {
  create: z.object({ body: productBody }),
  update: z.object({
    params: z.object({ productId: objectId }),
    body: productBody.partial().refine(b => Object.keys(b).length > 0, { message: "Send at least one field to update" })
  }),
  productId: z.object({ params: z.object({ productId: objectId }) }),
  list: z.object({
    query: z.object({
      status: z.enum(["draft", "active", "blocked"]).optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(50).default(10)
    })
  }),
  stock: z.object({
    params: z.object({ productId: objectId, variantId: objectId }),
    body: z.object({ stock: z.number().int().min(0) })
  })
};