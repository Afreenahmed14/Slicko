const bcrypt = require("bcryptjs");
const User = require("../users/user.model");
const Seller = require("./seller.model");
const env = require("../../config/env");
const ApiError = require("../../utils/apiError");
const asyncHandler = require("../../utils/asyncHandler");
const { issueSession } = require("../auth/auth.controller");
const Product = require("../customers/products/product.model");

const register = asyncHandler(async (req, res) => {
  const { firstName, lastName = "", email, password, storeName, businessType, contactName, phone, address, gstin = "", pan = "" } = req.validated.body;
  const normalizedEmail = email.toLowerCase();
  if (await User.exists({ email: normalizedEmail })) throw new ApiError(409, "An account with this email already exists");
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  let user;
  try {
    user = await User.create({ firstName, lastName, email: normalizedEmail, phone, passwordHash, role: "customer", isActive: true });
    const seller = await Seller.create({ user: user._id, storeName, businessType, contactName, phone, address, gstin, pan, status: "pending" });
    res.status(201).json({ success: true, message: "Seller application submitted. Sign in after admin approval.", data: { seller } });
  } catch (error) {
    if (user?._id) await Promise.all([Seller.deleteOne({ user: user._id }), User.deleteOne({ _id: user._id })]);
    if (error.code === 11000) throw new ApiError(409, "An account with this email already exists");
    throw error;
  }
});
const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.validated.body.email.toLowerCase() }).select("+passwordHash +refreshSessions");
  if (!user || !(await bcrypt.compare(req.validated.body.password, user.passwordHash))) throw new ApiError(401, "Invalid seller email or password");
  if (!user.isActive) throw new ApiError(403, "This seller account is inactive");
  const seller = await Seller.findOne({ user: user._id });
  if (!seller || seller.status !== "approved" || user.role !== "seller") throw new ApiError(403, "Seller application is not approved");
  const session = await issueSession(user, req, res);
  res.json({ success: true, message: "Seller login successful", data: { ...session, seller } });
});
const apply = asyncHandler(async (req, res) => {
  const existing = await Seller.findOne({ user: req.user.id });
  if (existing) throw new ApiError(409, `You already have a seller application (status: ${existing.status})`);
  const seller = await Seller.create({ ...req.validated.body, user: req.user.id, status: "pending" });
  res.status(201).json({ success: true, message: "Seller application submitted. Waiting for admin approval.", data: { seller } });
});
const me = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user.id });
  if (!seller) throw new ApiError(404, "Seller application not found");
  res.json({ success: true, data: { user: req.user, seller } });
});
const dashboard = asyncHandler(async (req, res) => {
  const seller = await Seller.findOne({ user: req.user.id });
  if (!seller || seller.status !== "approved") throw new ApiError(403, "Only approved sellers can view the dashboard");
  const products = await Product.find({ seller: seller._id }).select("name isActive stock");
  res.json({ success: true, data: { products: { total: products.length, active: products.filter(p => p.isActive).length, inactive: products.filter(p => !p.isActive).length }, lowStock: products.filter(p => p.stock <= 5) } });
});
module.exports = { register, login, apply, me, dashboard };
