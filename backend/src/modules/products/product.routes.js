const router = require("express").Router();
const controller = require("./product.controller");
const { protect, authorize } = require("../../middleware/auth");
const validate = require("../../middleware/validate");
const schemas = require("./product.validation");

router.use(protect, authorize("seller"));
router.post("/", validate(schemas.create), controller.create);

module.exports = router;