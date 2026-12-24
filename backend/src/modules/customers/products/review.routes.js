const router = require("express").Router();
const { z } = require("zod");
const { protect, authorize } = require("../../../middleware/auth");
const validate = require("../../../middleware/validate");
const controller = require("./review.controller");
const productId = z.object({ params: z.object({ productId: z.string().regex(/^[a-f\d]{24}$/i) }) });
const reviewId = z.object({ params: z.object({ reviewId: z.string().regex(/^[a-f\d]{24}$/i) }) });
const createReview = z.object({
  params: z.object({ productId: z.string().regex(/^[a-f\d]{24}$/i) }),
  body: z.object({
    orderId: z.string().regex(/^[a-f\d]{24}$/i),
    rating: z.number().int().min(1).max(5),
    title: z.string().trim().max(120).optional().default(""),
    text: z.string().trim().min(5).max(2000)
  }).strict()
});
router.get("/products/:productId/reviews", validate(productId), controller.list);
router.post("/products/:productId/reviews", protect, authorize("customer"), validate(createReview), controller.create);
router.post("/reviews/:reviewId/helpful", protect, authorize("customer"), validate(reviewId), controller.voteHelpful);
router.delete("/reviews/:reviewId/helpful", protect, authorize("customer"), validate(reviewId), controller.voteHelpful);
module.exports = router;
