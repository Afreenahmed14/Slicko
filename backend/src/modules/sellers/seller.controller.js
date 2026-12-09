const Seller = require("./seller.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

const apply = asyncHandler(async (req, res) => {
  const existing = await Seller.findOne({ user: req.user.id });
  if (existing) {
    throw new ApiError(409, `You already have a seller application (status: ${existing.status})`);
  }

  const seller = await Seller.create({
    ...req.validated.body,
    user: req.user.id,
    status: "pending"
  });

  res.status(201).json({
    success: true,
    message: "Seller application submitted. Waiting for admin approval.",
    data: { seller }
  });
});

const me = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user.id });
  if (!seller) throw new ApiError(404, "You have not applied as a seller");
  res.json({ success: true, data: { seller } });
});

module.exports = { apply, me };