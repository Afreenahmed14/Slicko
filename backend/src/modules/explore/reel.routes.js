const router = require("express").Router();
const controller = require("./reel.controller");
const { protect, authorize } = require("../../middleware/auth");

router.get("/", controller.list);
router.get("/:reelId/recommended", controller.recommended);
router.post("/:reelId/like", protect, authorize("customer"), controller.like);
router.delete("/:reelId/like", protect, authorize("customer"), controller.unlike);

module.exports = router;
