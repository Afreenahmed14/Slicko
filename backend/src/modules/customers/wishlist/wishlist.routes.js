
const router = require("express").Router();

const controller = require("./wishlist.controller");
const validate = require("../../../middleware/validate");
const { protect, authorize } = require("../../../middleware/auth");
const schemas = require("./wishlist.validation");

router.use(protect, authorize("customer"));

router.get("/", controller.getWishlist);

router.post(
  "/items",
  validate(schemas.addItem),
  controller.addItem
);

router.delete(
  "/items/:productId",
  validate(schemas.removeItem),
  controller.removeItem
);

router.delete("/", controller.clearWishlist);

module.exports = router;
