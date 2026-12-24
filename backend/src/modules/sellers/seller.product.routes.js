const router = require("express").Router();
const { protect, authorize } = require("../../middleware/auth");
const validate = require("../../middleware/validate");
const upload = require("../../middleware/upload");
const sellerController = require("./seller.product.controller");
const productController = require("../customers/products/product.controller");
const schemas = require("./seller.product.validation");

router.use(protect, authorize("seller"));
router.get("/", sellerController.list);
router.get("/:productId", validate(schemas.productId), sellerController.getById);
router.post("/", upload.array("images", 8), validate(schemas.create), productController.create);
router.patch("/:productId", validate(schemas.update), productController.update);
router.delete("/:productId", validate(schemas.productId), productController.remove);
router.post("/:productId/images", upload.array("images", 8), validate(schemas.productId), productController.addImages);
router.delete("/:productId/images", validate(schemas.deleteImage), productController.deleteImage);
module.exports = router;
