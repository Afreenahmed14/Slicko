const SellerProfile = require("./seller.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

const getStore = asyncHandler(async (req, res) => {
  const seller = await SellerProfile.findOne({ user: req.user._id, status: "active" });
  if (!seller) throw new ApiError(404, "Seller store not found");
  res.json({ success: true, data: { store: seller } });
});

const updateStore = asyncHandler(async (req, res) => {
  const seller = await SellerProfile.findOne({ user: req.user._id, status: "active" });
  if (!seller) throw new ApiError(404, "Seller store not found");

  const updates = req.validated.body;
  for (const [key, value] of Object.entries(updates)) {
    if (key === "address") {
      for (const [addressKey, addressValue] of Object.entries(value)) {
        seller.address.set(addressKey, addressValue);
      }
    } else {
      seller.set(key, value);
    }
  }

  await seller.save();
  res.json({ success: true, message: "Store profile updated successfully", data: { store: seller } });
});

module.exports = { getStore, updateStore };
