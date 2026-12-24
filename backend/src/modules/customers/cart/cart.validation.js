const { z } = require("zod");
const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid product ID");
const addItem = z.object({ body: z.object({ productId: objectId, quantity: z.coerce.number().int().min(1).max(100).default(1) }) });
const updateItem = z.object({ params: z.object({ productId: objectId }), body: z.object({ quantity: z.coerce.number().int().min(1).max(100) }) });
const removeItem = z.object({ params: z.object({ productId: objectId }) });
const savedItem = z.object({ params: z.object({ productId: objectId }) });
module.exports = { addItem, updateItem, removeItem, savedItem };
