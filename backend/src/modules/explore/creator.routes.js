const router = require("express").Router();
const controller = require("./reel.controller");
const { protect, authorize } = require("../../middleware/auth");

router.post("/:creatorId/follow", protect, authorize("customer"), controller.follow);
router.delete("/:creatorId/follow", protect, authorize("customer"), controller.unfollow);

module.exports = router;
