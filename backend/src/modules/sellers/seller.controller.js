const bcrypt = require("bcryptjs");
const User = require("../users/user.model");
const SellerProfile = require("./seller.model");
const env = require("../../config/env");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const { issueSession } = require("../auth/auth.controller");

const register = asyncHandler(async (req, res) => {
  const { firstName, lastName = "", email, password, storeName, businessType, contactName, phone, address, gstin = "", pan = "" } = req.validated.body;
  const normalizedEmail = email.toLowerCase();
  if (await User.exists({ email: normalizedEmail })) throw new ApiError(409, "An account with this email already exists");
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  let user;
  try {
    user = await User.create({ firstName, lastName, email: normalizedEmail, phone, passwordHash, role: "seller", isActive: true });
    const seller = await SellerProfile.create({ user: user._id, storeName, businessType, contactName, phone, address, gstin, pan, status: "active" });
    const session = await issueSession(user, req, res);
    res.status(201).json({ success: true, message: "Seller account created", data: { ...session, seller } });
  } catch (error) {
    if (user?._id) await Promise.all([SellerProfile.deleteOne({ user: user._id }), User.deleteOne({ _id: user._id })]);
    if (error.code === 11000) throw new ApiError(409, "An account with this email already exists");
    throw error;
  }
});

const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.validated.body.email.toLowerCase(), role: "seller" }).select("+passwordHash +refreshSessions");
  if (!user || !(await bcrypt.compare(req.validated.body.password, user.passwordHash))) throw new ApiError(401, "Invalid seller email or password");
  if (!user.isActive) throw new ApiError(403, "This seller account is inactive");
  const seller = await SellerProfile.findOne({ user: user._id });
  if (!seller || seller.status !== "active") throw new ApiError(403, "This seller account is unavailable");
  const session = await issueSession(user, req, res);
  res.json({ success: true, message: "Seller login successful", data: { ...session, seller } });
});

const me = asyncHandler(async (req, res) => {
  const seller = await SellerProfile.findOne({ user: req.user.id });
  if (!seller || seller.status !== "active") throw new ApiError(403, "Seller profile is unavailable");
  res.json({ success: true, data: { user: req.user, seller } });
});

module.exports = { register, login, me };
