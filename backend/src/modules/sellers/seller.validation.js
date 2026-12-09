const { z } = require("zod");

const pickupAddress = z.object({
  line1: z.string().trim().min(1).max(150),
  line2: z.string().trim().max(150).optional(),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  postalCode: z.string().trim().min(3).max(12),
  country: z.string().trim().max(80).optional()
});

module.exports = {
  apply: z.object({
    body: z.object({
      storeName: z.string().trim().min(2).max(100),
      description: z.string().trim().max(1000).optional(),
      contactEmail: z.string().trim().email().max(150).optional(),
      contactPhone: z.string().trim().min(5).max(20),
      gstNumber: z
        .string()
        .trim()
        .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i, "Invalid GST number")
        .optional(),
      pickupAddress
    })
  })
};