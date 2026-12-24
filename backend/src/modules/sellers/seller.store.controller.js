const Seller = require("./seller.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const getStore = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user._id, status: "approved" });
  if (!seller) throw new ApiError(404, "Approved seller store not found");
  res.json({ success: true, data: { store: seller } });
});
const updateStore = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user._id, status: "approved" });
  if (!seller) throw new ApiError(404, "Approved seller store not found");
  for (const [key, value] of Object.entries(req.validated.body)) {
    if (key === "address") seller.address = { ...(seller.address?.toObject?.() || seller.address || {}), ...value };
    else seller.set(key, value);
  }
  await seller.save();
  res.json({ success: true, message: "Store profile updated successfully", data: { store: seller } });
});
module.exports = { getStore, updateStore };
