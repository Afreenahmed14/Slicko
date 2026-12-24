const router = require("express").Router();
const { z } = require("zod");
const Notification = require("./notification.model");
const validate = require("../../middleware/validate");
const { protect, authorize } = require("../../middleware/auth");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");

const idSchema = z.object({ params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }) });
router.use(protect, authorize("customer"));

router.get("/", asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
  const filter = { user: req.user._id };
  const [notifications, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ ...filter, readAt: null })
  ]);
  res.json({ success: true, data: { notifications, unread, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } } });
}));

router.patch("/read-all", asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  res.json({ success: true, message: "All notifications marked as read" });
}));

router.patch("/:id/read", validate(idSchema), asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id }, { $set: { readAt: new Date() } }, { new: true });
  if (!notification) throw new ApiError(404, "Notification not found");
  res.json({ success: true, data: { notification } });
}));
module.exports = router;
