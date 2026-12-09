const router = require("express").Router();
const controller = require("./seller.controller");
const { protect } = require("../../middleware/auth");
const validate = require("../../middleware/validate");
const schemas = require("./seller.validation");

router.use(protect);
router.post("/apply", validate(schemas.apply), controller.apply);
router.get("/me", controller.me);

module.exports = router;