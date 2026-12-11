const router = require("express").Router();
const controller = require("./product.controller");
const { protect, authorize } = require("../../middleware/auth");
const validate = require("../../middleware/validate");
const schemas = require("./product.validation");

router.use(protect, authorize("seller"));
router.post("/", validate(schemas.create), controller.create);
router.get("/", validate(schemas.list), controller.listMine);
router.get("/:productId", validate(schemas.productId), controller.getMine);
router.patch("/:productId", validate(schemas.update), controller.updateMine);
router.delete("/:productId", validate(schemas.productId), controller.removeMine);
router.patch("/:productId/variants/:variantId/stock", validate(schemas.stock), controller.updateStock);

module.exports = router;