const router = require("express").Router();
const controller = require("./admin.controller");
const { protect, authorize } = require("../../middleware/auth");
const validate = require("../../middleware/validate");
const schemas = require("./admin.validation");
const productSchemas = require("../products/product.validation");

router.use(protect, authorize("admin"));

router.get("/sellers", validate(schemas.listSellers), controller.listSellers);
router.patch("/sellers/:sellerId/approve", validate(schemas.sellerId), controller.approveSeller);
router.patch("/sellers/:sellerId/reject", validate(schemas.reject), controller.rejectSeller);
router.patch("/sellers/:sellerId/suspend", validate(schemas.reject), controller.suspendSeller);
router.patch("/sellers/:sellerId/reinstate", validate(schemas.sellerId), controller.reinstateSeller);
router.get("/products", validate(productSchemas.list), controller.listProducts);
router.get("/products/:productId", validate(productSchemas.productId), controller.getProduct);
router.patch("/products/:productId/block", validate(schemas.block), controller.blockProduct);
router.patch("/products/:productId/unblock", validate(productSchemas.productId), controller.unblockProduct);
router.get("/dashboard", controller.getDashboard);

module.exports = router;