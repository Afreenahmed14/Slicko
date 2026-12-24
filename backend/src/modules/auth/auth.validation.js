const { z } = require("zod");
const phone = z.string().trim().max(20).optional().or(z.literal(""));
const registerSchema = z.object({ body: z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().max(60).optional().default(""),
  email: z.string().trim().email().max(254),
  phone,
  password: z.string().min(8).max(72)
}) });
const loginSchema = z.object({ body: z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(72)
}) });
const forgotSchema = z.object({ body: z.object({ email: z.string().trim().email().max(254) }) });
const resetSchema = z.object({ body: z.object({ token: z.string().regex(/^[a-f\d]{64}$/i), password: z.string().min(8).max(72) }) });
module.exports = { registerSchema, loginSchema, forgotSchema, resetSchema };
