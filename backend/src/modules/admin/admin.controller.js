const Seller = require("../sellers/seller.model");
const User = require("../users/user.model");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

const listSellers = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.validated.query;
  const filter = status ? { status } : {};

  const [sellers, total] = await Promise.all([
    Seller.find(filter)
      .populate("user", "firstName lastName email phone")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Seller.countDocuments(filter)
  ]);

  res.json({
    success: true,
    data: {
      sellers,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    }
  });
});

const approveSeller = asyncHandler(async (req, res) => {
  const seller = await Seller.findById(req.validated.params.sellerId);
  if (!seller) throw new ApiError(404, "Seller application not found");

  if (!["pending", "rejected"].includes(seller.status)) {
    throw new ApiError(409, `Seller is already ${seller.status}`);
  }

  const userExists = await User.exists({ _id: seller.user });
  if (!userExists) throw new ApiError(404, "The seller's user account no longer exists");

  seller.status = "approved";
  seller.rejectionReason = "";
  seller.reviewedBy = req.user.id;
  seller.reviewedAt = new Date();
  await seller.save();

  // Only customers become sellers; other roles (like admin) are left untouched
  await User.updateOne({ _id: seller.user, role: "customer" }, { $set: { role: "seller" } });

  res.json({ success: true, message: "Seller approved", data: { seller } });
});

const rejectSeller = asyncHandler(async (req, res) => {
  const seller = await Seller.findById(req.validated.params.sellerId);
  if (!seller) throw new ApiError(404, "Seller application not found");

  if (seller.status !== "pending") {
    throw new ApiError(409, `Only pending applications can be rejected (current status: ${seller.status})`);
  }

  seller.status = "rejected";
  seller.rejectionReason = req.validated.body.reason;
  seller.reviewedBy = req.user.id;
  seller.reviewedAt = new Date();
  await seller.save();

  res.json({ success: true, message: "Seller rejected", data: { seller } });
});

module.exports = { listSellers, approveSeller, rejectSeller };