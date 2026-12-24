// const { z } = require("zod");
// const address = z.object({
//   label: z.string().trim().max(40).optional(),
//   fullName: z.string().trim().min(1).max(100),
//   phone: z.string().trim().min(5).max(20),
//   line1: z.string().trim().min(1).max(150),
//   line2: z.string().trim().max(150).optional(),
//   landmark: z.string().trim().max(100).optional(),
//   city: z.string().trim().min(1).max(80),
//   state: z.string().trim().min(1).max(80),
//   postalCode: z.string().trim().min(3).max(12),
//   country: z.string().trim().max(80).optional(),
//   isDefault: z.boolean().optional()
// });
// module.exports = {
//   updateProfile: z.object({ body: z.object({
//     firstName: z.string().trim().min(1).max(60).optional(),
//     lastName: z.string().trim().max(60).optional(),
//     phone: z.string().trim().max(20).optional()
//   }) }),
//   addAddress: z.object({ body: address }),
//   updateAddress: z.object({ params: z.object({ addressId: z.string().regex(/^[a-f\\d]{24}$/i) }), body: address.partial() })
// };

const { z } = require("zod");
const address = z.object({
  label: z.string().trim().max(40).optional(),
  fullName: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(5).max(20),
  line1: z.string().trim().min(1).max(150),
  line2: z.string().trim().max(150).optional(),
  landmark: z.string().trim().max(100).optional(),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  postalCode: z.string().trim().min(3).max(12),
  country: z.string().trim().max(80).optional(),
  isDefault: z.boolean().optional()
});
module.exports = {
  updateProfile: z.object({ body: z.object({
    firstName: z.string().trim().min(1).max(60).optional(),
    lastName: z.string().trim().max(60).optional(),
    phone: z.string().trim().max(20).optional()
  }) }),
  changePassword: z.object({ body: z.object({ currentPassword: z.string().min(1).max(72), newPassword: z.string().min(8).max(72) }) }),
  addAddress: z.object({ body: address }),
  updateAddress: z.object({ params: z.object({ addressId: z.string().regex(/^[a-f\d]{24}$/i) }), body: address.partial() })
};

module.exports.address = address;
