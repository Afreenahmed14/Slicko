const router = require("express").Router();
const controller = require("./cart.controller");
const validate = require("../../../middleware/validate");
const { protect, authorize } = require("../../../middleware/auth");
const schemas = require("./cart.validation");

router.use(protect, authorize("customer"));
router.get("/", controller.getCart);
router.post("/items", validate(schemas.addItem), controller.addItem);
router.patch("/items/:productId", validate(schemas.updateItem), controller.updateItem);
router.delete("/items/:productId", validate(schemas.removeItem), controller.removeItem);
router.post("/items/:productId/save-for-later", validate(schemas.savedItem), controller.saveForLater);
router.post("/saved/:productId/move-to-cart", validate(schemas.savedItem), controller.moveToCart);
router.delete("/", controller.clearCart);
module.exports = router;
