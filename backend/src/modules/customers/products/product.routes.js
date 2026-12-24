const router = require("express").Router();
const controller = require("./product.controller");
const { protect, authorize } = require("../../../middleware/auth");
const validate = require("../../../middleware/validate");
const upload = require("../../../middleware/upload");
const schemas = require("./product.validation");

router.get("/", controller.list);
router.get("/search", controller.search);
router.get("/trending", controller.trending);
router.get("/:productId/similar", controller.similar);
router.get("/:productId/complete-the-look", controller.completeTheLook);
router.get("/brands", controller.brands);
router.get("/recommended", protect, authorize("customer"), controller.recommended);
router.get("/:productId", validate(schemas.productId), controller.getById);

router.post("/", protect, authorize("seller", "admin"), upload.array("images", 8), validate(schemas.createProduct), controller.create);
router.patch("/:productId", protect, authorize("seller", "admin"), validate(schemas.updateProduct), controller.update);
router.delete("/:productId", protect, authorize("seller", "admin"), validate(schemas.productId), controller.remove);
router.post("/:productId/images", protect, authorize("seller", "admin"), upload.array("images", 8), validate(schemas.productId), controller.addImages);
router.delete("/:productId/images", protect, authorize("seller", "admin"), validate(schemas.deleteImage), controller.deleteImage);

module.exports = router;
