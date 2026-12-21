const router = require("express").Router();
const controller = require("./auth.controller");
const validate = require("../../middleware/validate");
const { protect } = require("../../middleware/auth");
const { registerSchema, loginSchema, forgotSchema, resetSchema } = require("./auth.validation");
const rateLimit = require("express-rate-limit");
const strict = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test" });
router.post("/register", validate(registerSchema), controller.register);
router.post("/login", strict, validate(loginSchema), controller.login);
router.post("/forgot-password", strict, validate(forgotSchema), controller.forgotPassword);
router.post("/reset-password", strict, validate(resetSchema), controller.resetPassword);
router.post("/refresh", controller.refresh);
router.post("/logout", controller.logout);
router.post("/logout-all", protect, controller.logoutAll);
module.exports = router;
