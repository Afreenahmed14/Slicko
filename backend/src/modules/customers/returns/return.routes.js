const router = require("express").Router();
const controller = require("./return.controller");
const validate = require("../../../middleware/validate");
const { protect, authorize } = require("../../../middleware/auth");
const schemas = require("./return.validation");

router.get("/policy", controller.policy);
router.use(protect);
router.get("/my", authorize("customer"), controller.myReturns);
router.get("/my/:returnId", authorize("customer"), validate(schemas.returnId), controller.getMyReturn);
router.get("/orders/:orderId/eligibility", authorize("customer"), validate(schemas.orderId), controller.eligibility);
router.post("/orders/:orderId", authorize("customer"), validate(schemas.create), controller.create);
router.patch("/:returnId/review", authorize("admin"), validate(schemas.review), controller.review);
router.patch("/:returnId/received", authorize("admin"), validate(schemas.returnId), controller.markReceived);
router.patch("/:returnId/refund", authorize("admin"), validate(schemas.refund), controller.updateRefund);
module.exports = router;
