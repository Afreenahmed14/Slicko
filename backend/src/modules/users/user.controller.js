const bcrypt = require("bcryptjs");
const User = require("./user.model");
const env = require("../../config/env");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ success: true, data: { user } });
});
const updateMe = asyncHandler(async (req, res) => {
  const allowed = ["firstName", "lastName", "phone"];
  const updates = Object.fromEntries(Object.entries(req.validated.body).filter(([key]) => allowed.includes(key)));
  const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true, runValidators: true });
  res.json({ success: true, message: "Profile updated", data: { user } });
});
const listAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ success: true, data: { addresses: user.addresses } });
});
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  const address = { ...req.validated.body };
  if (address.isDefault || user.addresses.length === 0) user.addresses.forEach(a => { a.isDefault = false; });
  if (user.addresses.length === 0) address.isDefault = true;
  user.addresses.push(address);
  await user.save();
  res.status(201).json({ success: true, message: "Address added", data: { addresses: user.addresses } });
});
const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, "Address not found");
  if (req.validated.body.isDefault) user.addresses.forEach(a => { a.isDefault = false; });
  Object.assign(address, req.validated.body);
  await user.save();
  res.json({ success: true, message: "Address updated", data: { addresses: user.addresses } });
});
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, "Address not found");
  const wasDefault = address.isDefault;
  address.deleteOne();
  if (wasDefault && user.addresses.length) user.addresses[0].isDefault = true;
  await user.save();
  res.json({ success: true, message: "Address deleted", data: { addresses: user.addresses } });
});
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.validated.body;
  const user = await User.findById(req.user.id).select("+passwordHash +refreshSessions");
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new ApiError(400, "Current password is incorrect");
  user.passwordHash = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);
  user.tokenVersion += 1;
  user.refreshSessions = [];
  await user.save();
  res.json({ success: true, message: "Password changed. Please log in again." });
});
module.exports = { changePassword, me, updateMe, listAddresses, addAddress, updateAddress, deleteAddress };
