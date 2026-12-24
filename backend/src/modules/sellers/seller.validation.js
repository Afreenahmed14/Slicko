const { z } = require("zod");
const businessTypes = ["individual", "sole_proprietorship", "partnership", "llp", "private_limited", "other"];
const addressSchema = z.object({
  line1: z.string().trim().min(1).max(150), line2: z.string().trim().max(150).optional().default(""),
  city: z.string().trim().min(1).max(80), state: z.string().trim().min(1).max(80),
  postalCode: z.string().trim().min(3).max(12), country: z.string().trim().min(2).max(80).optional().default("India")
});
const registerSchema = z.object({ body: z.object({
  firstName: z.string().trim().min(1).max(60), lastName: z.string().trim().max(60).optional().default(""),
  email: z.string().trim().email().max(254), password: z.string().min(8).max(72),
  storeName: z.string().trim().min(2).max(120), businessType: z.enum(businessTypes).optional().default("individual"),
  contactName: z.string().trim().min(1).max(120), phone: z.string().trim().min(7).max(20), address: addressSchema,
  gstin: z.string().trim().max(15).optional().default(""), pan: z.string().trim().max(10).optional().default("")
}) });
const loginSchema = z.object({ body: z.object({ email: z.string().trim().email(), password: z.string().min(1).max(72) }) });
const updateStoreSchema = z.object({ body: z.object({
  storeName: z.string().trim().min(2).max(120).optional(), businessType: z.enum(businessTypes).optional(),
  contactName: z.string().trim().min(1).max(120).optional(), phone: z.string().trim().min(7).max(20).optional(),
  address: addressSchema.partial().optional(), gstin: z.string().trim().max(15).optional(), pan: z.string().trim().max(10).optional()
}).strict().refine(value => Object.keys(value).length > 0, { message: "Provide at least one store field to update" }) });
const apply = z.object({ body: z.object({
  storeName: z.string().trim().min(2).max(120), description: z.string().trim().max(1000).optional(),
  contactEmail: z.string().trim().email().max(150).optional(), contactPhone: z.string().trim().min(5).max(20),
  gstNumber: z.string().trim().max(20).optional(), pickupAddress: addressSchema
}) });
module.exports = { registerSchema, loginSchema, updateStoreSchema, apply };
