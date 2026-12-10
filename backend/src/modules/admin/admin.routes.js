const router = require("express").Router();
const controller = require("./admin.controller");
const { protect, authorize } = require("../../middleware/auth");
const validate = require("../../middleware/validate");
const schemas = require("./admin.validation");

router.use(protect, authorize("admin"));

router.get("/sellers", validate(schemas.listSellers), controller.listSellers);
router.patch("/sellers/:sellerId/approve", validate(schemas.sellerId), controller.approveSeller);
router.patch("/sellers/:sellerId/reject", validate(schemas.reject), controller.rejectSeller);

module.exports = router;