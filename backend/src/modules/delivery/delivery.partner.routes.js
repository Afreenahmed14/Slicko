const router = require("express").Router();
const { protect, authorize } = require("../../middleware/auth");
const controller = require("./delivery.controller");
router.use(protect, authorize("delivery"));
router.get("/dashboard", controller.deliveryDashboard);
module.exports = router;
