const router = require("express").Router();
const adminRouter = require("express").Router();
const controller = require("./order.controller");
const validate = require("../../../middleware/validate");
const { protect, authorize } = require("../../../middleware/auth");
const schemas = require("./order.validation");

router.use(protect, authorize("customer"));
router.post("/", validate(schemas.placeOrder), controller.placeOrder);
router.get("/", controller.listMyOrders);
router.post("/checkout/summary", validate(schemas.checkoutRequest), controller.checkoutSummary);
router.post("/checkout/validate", validate(schemas.checkoutRequest), controller.validateCheckout);
router.get("/:orderId/invoice", validate(schemas.orderId), controller.getInvoice);
router.get("/:orderId", validate(schemas.orderId), controller.getMyOrder);
router.post("/:orderId/cancel", validate(schemas.cancelOrder), controller.cancelMyOrder);

adminRouter.use(protect, authorize("admin"));
adminRouter.patch("/:orderId/status", validate(schemas.adminStatus), controller.adminUpdateStatus);
module.exports = { customerRouter: router, adminRouter };
