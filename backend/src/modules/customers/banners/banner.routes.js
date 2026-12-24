const router = require("express").Router();
const Banner = require("./banner.model");
const asyncHandler = require("../../../utils/asyncHandler");

router.get("/", asyncHandler(async (_req, res) => {
  const now = new Date();
  const banners = await Banner.find({
    isActive: true,
    $and: [{ $or: [{ startsAt: null }, { startsAt: { $lte: now } }] }, { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] }]
  }).sort({ sortOrder: 1, createdAt: -1 }).limit(10);
  res.json({ success: true, data: { banners } });
}));
module.exports = router;
