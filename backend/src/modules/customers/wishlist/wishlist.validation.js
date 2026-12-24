
const { z } = require("zod");

const objectId = z.string().regex(
  /^[a-f\d]{24}$/i,
  "Invalid product ID"
);

const addItem = z.object({
  body: z.object({
    productId: objectId
  })
});

const removeItem = z.object({
  params: z.object({
    productId: objectId
  })
});

module.exports = {
  addItem,
  removeItem
};

