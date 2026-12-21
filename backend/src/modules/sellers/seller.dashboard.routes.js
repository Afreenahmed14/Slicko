const router = require("express").Router();
const { protect, authorize } = require("../../middleware/auth");
const { dashboard } = require("./seller.dashboard.controller");
router.get("/", protect, authorize("seller"), dashboard);
module.exports = router;
