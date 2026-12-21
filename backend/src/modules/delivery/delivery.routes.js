const router = require("express").Router();
const { z } = require("zod");
const { protect, authorize } = require("../../middleware/auth");
const validate = require("../../middleware/validate");
const controller = require("./delivery.controller");
const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");
const createSchema = z.object({ body: z.object({
  firstName: z.string().trim().min(1).max(60), lastName: z.string().trim().max(60).optional().default(""),
  email: z.string().trim().email().max(254), phone: z.string().trim().max(20).optional().default(""), password: z.string().min(8).max(72)
}).strict() });
const statusSchema = z.object({ params: z.object({ partnerId: id }), body: z.object({ isActive: z.boolean() }).strict() });
const assignmentSchema = z.object({ params: z.object({ shipmentId: id }), body: z.object({ deliveryPartnerId: id }).strict() });
const shipmentSchema = z.object({ params: z.object({ shipmentId: id }) });
router.use(protect, authorize("admin"));
router.post("/partners", validate(createSchema), controller.createPartner);
router.get("/partners", controller.listPartners);
router.patch("/partners/:partnerId/status", validate(statusSchema), controller.updatePartnerStatus);
router.get("/shipments/unassigned", controller.listUnassigned);
router.post("/shipments/:shipmentId/assign", validate(assignmentSchema), controller.assignShipment);
router.delete("/shipments/:shipmentId/assignment", validate(shipmentSchema), controller.unassignShipment);
module.exports = router;
