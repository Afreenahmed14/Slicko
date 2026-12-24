const router = require("express").Router();
const { z } = require("zod");
const { protect, authorize } = require("../../middleware/auth");
const validate = require("../../middleware/validate");
const controller = require("./seller.order.controller");

const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid order ID");
const scanSchema = z.object({ body: z.object({
  qr: z.string().trim().min(1).max(250),
  eventId: z.string().trim().min(8).max(100),
  location: z.string().trim().max(120).optional().default(""),
  note: z.string().trim().max(300).optional().default("")
}).strict() });
const orderIdSchema = z.object({ params: z.object({ orderId: id }) });

router.use(protect, authorize("seller"));
router.get("/", controller.listOrders);
router.get("/returns", controller.listReturns);
router.post("/scan", validate(scanSchema), controller.scanShipment);
router.get("/:orderId", validate(orderIdSchema), controller.getOrder);
module.exports = router;
