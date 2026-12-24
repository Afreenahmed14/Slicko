const mongoose = require("mongoose");
const Product = require("./product.model");
const ApiError = require("../../utils/apiError");

// items: [{ productId, variantId, quantity }]
const reserveStock = async (items) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (const { productId, variantId, quantity } of items) {
        if (!Number.isInteger(quantity) || quantity < 1) {
          throw new ApiError(400, "Quantity must be a positive whole number");
        }
        const result = await Product.updateOne(
          { _id: productId, status: "active", variants: { $elemMatch: { _id: variantId, stock: { $gte: quantity } } } },
          { $inc: { "variants.$.stock": -quantity } },
          { session }
        );
        if (result.modifiedCount !== 1) throw new ApiError(409, "Not enough stock or product unavailable");
      }
    });
  } finally {
    await session.endSession();
  }
};

module.exports = { reserveStock };
